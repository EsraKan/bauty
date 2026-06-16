using System.Text;
using BeautySalonCRM.API.Models;
using BeautySalonCRM.API.Services;
using BeautySalonCRM.Domain.DTOs;
using BeautySalonCRM.Domain.Interfaces;
using BeautySalonCRM.Infrastructure.Persistence;
using BeautySalonCRM.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Role = BeautySalonCRM.Domain.Models.Role;
using User = BeautySalonCRM.Domain.Models.User;

var builder = WebApplication.CreateBuilder(args);
var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

// ─── Veritabanı ───────────────────────────────────────────────────────────────
var connectionString = GetConnectionString(builder.Configuration);
builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));

static string GetConnectionString(IConfiguration config)
{
    // Render'ın DATABASE_URL formatı: postgresql://user:pass@host:port/db
    var databaseUrl = Environment.GetEnvironmentVariable("DATABASE_URL");
    if (!string.IsNullOrEmpty(databaseUrl))
    {
        var uri = new Uri(databaseUrl);
        var userInfo = uri.UserInfo.Split(':');
        return $"Host={uri.Host};Port={uri.Port};Database={uri.AbsolutePath.TrimStart('/')};Username={userInfo[0]};Password={userInfo[1]};SSL Mode=Require;Trust Server Certificate=true";
    }
    return config.GetConnectionString("DefaultConnection")!;
}

// ─── Microsoft Identity ───────────────────────────────────────────────────────
builder.Services.AddIdentity<User, Role>(options =>
{
    options.Password.RequireDigit = true;
    options.Password.RequiredLength = 8;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
    options.User.RequireUniqueEmail = true;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    options.Lockout.MaxFailedAccessAttempts = 5;
})
.AddEntityFrameworkStores<AppDbContext>()
.AddDefaultTokenProviders();

// ─── JWT Kimlik Doğrulama ─────────────────────────────────────────────────────
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var jwtSecret = jwtSettings["Secret"]
    ?? throw new InvalidOperationException("JWT Secret yapılandırılmamış.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ClockSkew = TimeSpan.Zero
    };
});

// ─── Yetkilendirme Politikaları ───────────────────────────────────────────────
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
    options.AddPolicy("EmployeeOrAdmin", policy => policy.RequireRole("Admin", "Employee"));
});

// ─── Uygulama Servisleri ──────────────────────────────────────────────────────
builder.Services.AddSingleton<SalonDataStore>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Beauty Salon CRM API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header. Örnek: 'Bearer {token}'",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(doc => new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecuritySchemeReference("Bearer"),
            new List<string>()
        }
    });
});

var app = builder.Build();

// ─── Veritabanı Migration + Rol Seed ─────────────────────────────────────────
await InitializeDatabaseAsync(app);

app.UseDefaultFiles();
app.UseStaticFiles();
app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthentication();
app.UseAuthorization();

// ─── Genel Endpoint'ler ───────────────────────────────────────────────────────
app.MapGet("/health", () => Results.Ok(new { status = "Salon uygulaması çalışıyor" }));

// ─── Auth Endpoint'leri ───────────────────────────────────────────────────────
var authGroup = app.MapGroup("/api/auth").WithTags("Auth");

authGroup.MapPost("/login", async (LoginRequest request, IAuthService authService) =>
{
    try
    {
        var response = await authService.LoginAsync(request);
        return Results.Ok(response);
    }
    catch (UnauthorizedAccessException ex)
    {
        return Results.Problem(ex.Message, statusCode: 401);
    }
})
.WithSummary("Kullanıcı girişi - JWT token döner");

authGroup.MapPost("/register", async (RegisterRequest request, IAuthService authService) =>
{
    try
    {
        var response = await authService.RegisterAsync(request);
        return Results.Created($"/api/users/{response.UserId}", response);
    }
    catch (InvalidOperationException ex)
    {
        return Results.BadRequest(new { message = ex.Message });
    }
})
.WithSummary("Yeni kullanıcı kaydı");

// ─── Kullanıcı Yönetimi Endpoint'leri (Admin) ────────────────────────────────
var usersGroup = app.MapGroup("/api/users").WithTags("Kullanıcı Yönetimi").RequireAuthorization("AdminOnly");

usersGroup.MapGet("/", async (IUserService userService) =>
    Results.Ok(await userService.GetAllAsync()))
.WithSummary("Tüm kullanıcıları listele [Admin]");

usersGroup.MapGet("/{id:guid}", async (Guid id, IUserService userService) =>
{
    try
    {
        return Results.Ok(await userService.GetByIdAsync(id));
    }
    catch (KeyNotFoundException)
    {
        return Results.NotFound(new { message = "Kullanıcı bulunamadı." });
    }
})
.WithSummary("Kullanıcı detayı getir [Admin]");

usersGroup.MapPost("/", async (CreateUserRequest request, IUserService userService) =>
{
    try
    {
        var user = await userService.CreateAsync(request);
        return Results.Created($"/api/users/{user.Id}", user);
    }
    catch (InvalidOperationException ex)
    {
        return Results.BadRequest(new { message = ex.Message });
    }
})
.WithSummary("Yeni kullanıcı oluştur [Admin]");

usersGroup.MapPut("/{id:guid}", async (Guid id, UpdateUserRequest request, IUserService userService) =>
{
    try
    {
        await userService.UpdateAsync(id, request);
        return Results.NoContent();
    }
    catch (KeyNotFoundException)
    {
        return Results.NotFound(new { message = "Kullanıcı bulunamadı." });
    }
    catch (InvalidOperationException ex)
    {
        return Results.BadRequest(new { message = ex.Message });
    }
})
.WithSummary("Kullanıcı bilgilerini güncelle [Admin]");

usersGroup.MapDelete("/{id:guid}", async (Guid id, IUserService userService) =>
{
    try
    {
        await userService.DeleteAsync(id);
        return Results.NoContent();
    }
    catch (KeyNotFoundException)
    {
        return Results.NotFound(new { message = "Kullanıcı bulunamadı." });
    }
})
.WithSummary("Kullanıcıyı pasifleştir [Admin]");

// ─── Rol Yönetimi Endpoint'leri ───────────────────────────────────────────────
usersGroup.MapGet("/{id:guid}/roles", async (Guid id, IUserService userService) =>
{
    try
    {
        var roles = await userService.GetUserRolesAsync(id);
        return Results.Ok(new { userId = id, roles });
    }
    catch (KeyNotFoundException)
    {
        return Results.NotFound(new { message = "Kullanıcı bulunamadı." });
    }
})
.WithSummary("Kullanıcının rollerini getir [Admin]");

usersGroup.MapPost("/{id:guid}/roles", async (Guid id, AssignRoleRequest request, IUserService userService) =>
{
    try
    {
        await userService.AssignRoleAsync(id, request.Role);
        return Results.Ok(new { message = $"'{request.Role}' rolü başarıyla atandı." });
    }
    catch (KeyNotFoundException)
    {
        return Results.NotFound(new { message = "Kullanıcı bulunamadı." });
    }
    catch (InvalidOperationException ex)
    {
        return Results.BadRequest(new { message = ex.Message });
    }
})
.WithSummary("Kullanıcıya rol ata [Admin]");

usersGroup.MapDelete("/{id:guid}/roles/{roleName}", async (Guid id, string roleName, IUserService userService) =>
{
    try
    {
        await userService.RemoveRoleAsync(id, roleName);
        return Results.Ok(new { message = $"'{roleName}' rolü başarıyla kaldırıldı." });
    }
    catch (KeyNotFoundException)
    {
        return Results.NotFound(new { message = "Kullanıcı bulunamadı." });
    }
    catch (InvalidOperationException ex)
    {
        return Results.BadRequest(new { message = ex.Message });
    }
})
.WithSummary("Kullanıcıdan rol kaldır [Admin]");

// ─── Mevcut Salon Endpoint'leri ───────────────────────────────────────────────
var salonGroup = app.MapGroup("/api").WithTags("Salon").RequireAuthorization("EmployeeOrAdmin");

salonGroup.MapGet("/services", (SalonDataStore store) => Results.Ok(store.Services))
    .WithSummary("Hizmetleri listele");

salonGroup.MapGet("/customers", (SalonDataStore store) => Results.Ok(store.Customers))
    .WithSummary("Müşterileri listele");

salonGroup.MapPost("/customers", (CustomerRequest request, SalonDataStore store) =>
{
    if (string.IsNullOrWhiteSpace(request.FullName))
        return Results.BadRequest("Müşteri adı zorunludur.");

    var customer = new Customer(Guid.NewGuid(), request.FullName.Trim(), request.Phone?.Trim() ?? string.Empty, DateTime.UtcNow);
    store.AddCustomer(customer);
    return Results.Created($"/api/customers/{customer.Id}", customer);
})
.WithSummary("Yeni müşteri ekle");

salonGroup.MapGet("/appointments", (SalonDataStore store) => Results.Ok(store.Appointments.Select(a => new
{
    a.Id,
    a.CustomerId,
    a.ServiceId,
    a.Date,
    a.Notes
})))
.WithSummary("Randevuları listele");

salonGroup.MapPost("/appointments", (AppointmentRequest request, SalonDataStore store) =>
{
    if (!store.Customers.Any(c => c.Id == request.CustomerId))
        return Results.BadRequest("Müşteri bulunamadı. Lütfen önce müşteri kaydedin.");

    if (!store.Services.Any(s => s.Id == request.ServiceId))
        return Results.BadRequest("Seçilen hizmet bulunamadı.");

    if (request.Date == default)
        return Results.BadRequest("Geçerli bir tarih seçin.");

    var appointment = new Appointment(Guid.NewGuid(), request.CustomerId, request.ServiceId, request.Date.ToUniversalTime(), request.Notes ?? string.Empty);
    store.AddAppointment(appointment);
    return Results.Created($"/api/appointments/{appointment.Id}", appointment);
})
.WithSummary("Yeni randevu oluştur");

salonGroup.MapGet("/calendar", (int? year, SalonDataStore store) =>
{
    var selectedYear = year ?? DateTime.UtcNow.Year;
    var months = Enumerable.Range(1, 12).Select(month => new CalendarMonth(
        new DateTime(selectedYear, month, 1).ToString("MMMM", new System.Globalization.CultureInfo("tr-TR")),
        store.Appointments
            .Where(a => a.Date.Year == selectedYear && a.Date.Month == month)
            .OrderBy(a => a.Date)
            .Select(a => new AppointmentDetails(
                a.Id,
                store.GetCustomer(a.CustomerId)?.FullName ?? "Bilinmeyen",
                store.GetService(a.ServiceId)?.Name ?? "Bilinmeyen",
                a.Date,
                a.Notes
            ))
            .ToList()
    )).ToList();

    return Results.Ok(months);
})
.WithSummary("Takvim görünümü");

app.Run();

// ─── Veritabanı Başlatma + Rol/Admin Seed ────────────────────────────────────
static async Task InitializeDatabaseAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();

    try
    {
        var dbContext = services.GetRequiredService<AppDbContext>();
        await dbContext.Database.MigrateAsync();
        logger.LogInformation("Veritabanı migration tamamlandı.");

        await SeedRolesAsync(services, logger);
        await SeedAdminUserAsync(services, app.Configuration, logger);
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Veritabanı başlatılırken hata oluştu.");
        throw;
    }
}

static async Task SeedRolesAsync(IServiceProvider services, ILogger logger)
{
    var roleManager = services.GetRequiredService<RoleManager<Role>>();
    string[] roles = ["Admin", "Employee"];

    foreach (var roleName in roles)
    {
        if (!await roleManager.RoleExistsAsync(roleName))
        {
            var role = new Role
            {
                Id = Guid.NewGuid(),
                Name = roleName,
                Description = roleName == "Admin" ? "Tam yetkili yönetici" : "Salon çalışanı"
            };
            await roleManager.CreateAsync(role);
            logger.LogInformation("Rol oluşturuldu: {RoleName}", roleName);
        }
    }
}

static async Task SeedAdminUserAsync(IServiceProvider services, IConfiguration config, ILogger logger)
{
    var userManager = services.GetRequiredService<UserManager<User>>();
    var adminConfig = config.GetSection("AdminSeed");

    var adminEmail = adminConfig["Email"] ?? "admin@beautysalon.com";
    var existing = await userManager.FindByEmailAsync(adminEmail);

    if (existing != null) return;

    var admin = new User
    {
        Id = Guid.NewGuid(),
        FirstName = adminConfig["FirstName"] ?? "Admin",
        LastName = adminConfig["LastName"] ?? "User",
        Email = adminEmail,
        UserName = adminEmail,
        IsActive = true,
        CreatedAt = DateTime.UtcNow
    };

    var result = await userManager.CreateAsync(admin, adminConfig["Password"] ?? "Admin123!");
    if (result.Succeeded)
    {
        await userManager.AddToRoleAsync(admin, "Admin");
        logger.LogInformation("Admin kullanıcı oluşturuldu: {Email}", adminEmail);
    }
    else
    {
        logger.LogWarning("Admin kullanıcı oluşturulamadı: {Errors}",
            string.Join(", ", result.Errors.Select(e => e.Description)));
    }
}
