using BeautySalonCRM.Domain.Enums;

namespace BeautySalonCRM.Domain.Models;

public class PackageSession
{
    public Guid Id { get; set; }
    public Guid PackageId { get; set; }
    public Package Package { get; set; } = null!;
    public int SessionNumber { get; set; }
    public DateTime PlannedDate { get; set; }
    public PackageSessionStatus Status { get; set; } = PackageSessionStatus.Pending;
    public Guid? AppointmentId { get; set; }
    public Appointment? Appointment { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
