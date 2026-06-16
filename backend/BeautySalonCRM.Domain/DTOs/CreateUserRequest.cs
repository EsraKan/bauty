namespace BeautySalonCRM.Domain.DTOs;

public class CreateUserRequest
{
    public string FirstName { get; set; } = null!;
    public string LastName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Phone { get; set; } = string.Empty;
    public string Password { get; set; } = null!;
    public string Role { get; set; } = "Employee";
}

public class AssignRoleRequest
{
    public string Role { get; set; } = null!;
}
