namespace BeautySalonCRM.Domain.DTOs;

public class AuthResponse
{
    public Guid UserId { get; set; }
    public string Token { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public IList<string> Roles { get; set; } = new List<string>();
    public string Role => Roles.FirstOrDefault() ?? string.Empty;
}
