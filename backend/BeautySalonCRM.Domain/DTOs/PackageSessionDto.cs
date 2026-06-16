namespace BeautySalonCRM.Domain.DTOs;

public class PackageSessionDto
{
    public Guid Id { get; set; }
    public Guid PackageId { get; set; }
    public int SessionNumber { get; set; }
    public DateTime PlannedDate { get; set; }
    public string Status { get; set; } = null!;
    public Guid? AppointmentId { get; set; }
    public string? Notes { get; set; }
}
