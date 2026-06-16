namespace BeautySalonCRM.Domain.Models;

public class Customer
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
    public DateTime RegistrationDate { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Active";
    public IList<Appointment> Appointments { get; set; } = new List<Appointment>();
    public IList<Package> Packages { get; set; } = new List<Package>();
    public IList<Note> NotesHistory { get; set; } = new List<Note>();
    public IList<Notification> Notifications { get; set; } = new List<Notification>();
}
