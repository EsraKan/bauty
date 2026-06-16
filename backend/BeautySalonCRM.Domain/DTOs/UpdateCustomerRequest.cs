namespace BeautySalonCRM.Domain.DTOs;

public class UpdateCustomerRequest
{
    public string? FullName { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Notes { get; set; }
}
