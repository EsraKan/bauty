namespace BeautySalonCRM.Domain.DTOs;

public class CreateCustomerRequest
{
    public string FullName { get; set; } = null!;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Notes { get; set; }
}
