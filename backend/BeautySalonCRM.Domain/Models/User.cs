using Microsoft.AspNetCore.Identity;

namespace BeautySalonCRM.Domain.Models;

public class User : IdentityUser<Guid>
{
    public string FirstName { get; set; } = null!;
    public string LastName { get; set; } = null!;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public IList<UserRole> UserRoles { get; set; } = new List<UserRole>();
    public Employee? EmployeeProfile { get; set; }
}
