namespace BeautySalonCRM.Domain.DTOs;

public class CustomerDto
{
    public Guid Id { get; set; }
    public string FirstName { get; set; } = null!;
    public string LastName { get; set; } = null!;
    public string Phone { get; set; } = null!;
    public string Email { get; set; } = null!;
    public DateTime? BirthDate { get; set; }
    public string? Notes { get; set; }
    public string? Allergies { get; set; }
    public string? PhotoUrl { get; set; }
    public DateTime RegistrationDate { get; set; }
    public string Status { get; set; } = null!;
}
