using BeautySalonCRM.Domain.Enums;

namespace BeautySalonCRM.Domain.Models;

public class Appointment
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public Guid EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    public Guid ServiceItemId { get; set; }
    public ServiceItem ServiceItem { get; set; } = null!;
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public AppointmentStatus Status { get; set; } = AppointmentStatus.Pending;
    public string? Notes { get; set; }
    public decimal Price { get; set; }
    public Guid? PackageSessionId { get; set; }
    public PackageSession? PackageSession { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
