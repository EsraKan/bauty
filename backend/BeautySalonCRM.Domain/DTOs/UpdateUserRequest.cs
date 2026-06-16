namespace BeautySalonCRM.Domain.DTOs;

public class UpdateUserRequest
{
    public string FirstName { get; set; } = null!;
    public string LastName { get; set; } = null!;
    public string Phone { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
