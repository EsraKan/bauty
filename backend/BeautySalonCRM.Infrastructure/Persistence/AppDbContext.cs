using BeautySalonCRM.Domain.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BeautySalonCRM.Infrastructure.Persistence;

public class AppDbContext : IdentityDbContext<User, Role, Guid,
    IdentityUserClaim<Guid>, UserRole, IdentityUserLogin<Guid>,
    IdentityRoleClaim<Guid>, IdentityUserToken<Guid>>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<ServiceItem> ServiceItems => Set<ServiceItem>();
    public DbSet<Package> Packages => Set<Package>();
    public DbSet<PackageSession> PackageSessions => Set<PackageSession>();
    public DbSet<Note> Notes => Set<Note>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<ReminderRule> ReminderRules => Set<ReminderRule>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Identity tablo isimleri özelleştirme
        builder.Entity<User>().ToTable("Users");
        builder.Entity<Role>().ToTable("Roles");
        builder.Entity<UserRole>().ToTable("UserRoles");
        builder.Entity<IdentityUserClaim<Guid>>().ToTable("UserClaims");
        builder.Entity<IdentityUserLogin<Guid>>().ToTable("UserLogins");
        builder.Entity<IdentityRoleClaim<Guid>>().ToTable("RoleClaims");
        builder.Entity<IdentityUserToken<Guid>>().ToTable("UserTokens");

        // UserRole navigation properties
        builder.Entity<UserRole>(entity =>
        {
            entity.HasOne(ur => ur.User)
                .WithMany(u => u.UserRoles)
                .HasForeignKey(ur => ur.UserId)
                .IsRequired();

            entity.HasOne(ur => ur.Role)
                .WithMany(r => r.UserRoles)
                .HasForeignKey(ur => ur.RoleId)
                .IsRequired();
        });

        // Employee -> User ilişkisi
        builder.Entity<Employee>(entity =>
        {
            entity.HasOne(e => e.User)
                .WithOne(u => u.EmployeeProfile)
                .HasForeignKey<Employee>(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Appointment ilişkileri
        builder.Entity<Appointment>(entity =>
        {
            entity.HasOne(a => a.Customer)
                .WithMany(c => c.Appointments)
                .HasForeignKey(a => a.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(a => a.Employee)
                .WithMany(e => e.Appointments)
                .HasForeignKey(a => a.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            // Appointment → PackageSession: FK Appointment tarafında
            entity.HasOne(a => a.PackageSession)
                .WithOne(ps => ps.Appointment)
                .HasForeignKey<Appointment>(a => a.PackageSessionId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // PackageSession.AppointmentId alanı Appointment tarafındaki FK üzerinden yönetilir
        builder.Entity<PackageSession>()
            .Ignore(ps => ps.AppointmentId);

        // Customer index
        builder.Entity<Customer>()
            .HasIndex(c => c.Email)
            .IsUnique();
    }
}
