using BeautySalonCRM.Domain.Enums;

namespace BeautySalonCRM.Domain.Models;

public class Notification
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public NotificationChannel Channel { get; set; } = NotificationChannel.Email;
    public string Title { get; set; } = null!;
    public string Body { get; set; } = null!;
    public DateTime ScheduledAt { get; set; }
    public DateTime? SentAt { get; set; }
    public bool IsSent { get; set; }
    public Guid? AppointmentId { get; set; }
    public Appointment? Appointment { get; set; }
    public Guid? PackageSessionId { get; set; }
    public PackageSession? PackageSession { get; set; }
    public IList<NotificationLog> Logs { get; set; } = new List<NotificationLog>();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
