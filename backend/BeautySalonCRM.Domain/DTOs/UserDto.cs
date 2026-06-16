namespace BeautySalonCRM.Domain.DTOs;

public class UserDto
{
    public Guid Id { get; set; }
    public string FirstName { get; set; } = null!;
    public string LastName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Phone { get; set; } = null!;
    public IList<string> Roles { get; set; } = new List<string>();
    public string Role => Roles.FirstOrDefault() ?? string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}
