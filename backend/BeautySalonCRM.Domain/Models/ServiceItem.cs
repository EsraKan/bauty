namespace BeautySalonCRM.Domain.Models;

public class ServiceItem
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public int DurationMinutes { get; set; }
    public string Category { get; set; } = "Beauty";
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public IList<Appointment> Appointments { get; set; } = new List<Appointment>();
    public IList<Package> Packages { get; set; } = new List<Package>();
}
