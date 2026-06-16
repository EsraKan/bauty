using Microsoft.AspNetCore.Identity;

namespace BeautySalonCRM.Domain.Models;

public class Role : IdentityRole<Guid>
{
    public string? Description { get; set; }
    public IList<UserRole> UserRoles { get; set; } = new List<UserRole>();
}
