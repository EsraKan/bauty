namespace BeautySalonCRM.Domain.Models;

public class Employee
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public string Position { get; set; } = "Stylist";
    public DateTime HireDate { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Active";
    public string? PhotoUrl { get; set; }
    public IList<Appointment> Appointments { get; set; } = new List<Appointment>();
}
