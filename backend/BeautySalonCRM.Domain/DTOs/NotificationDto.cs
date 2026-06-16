namespace BeautySalonCRM.Domain.DTOs;

public class NotificationDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public string Channel { get; set; } = null!;
    public string Title { get; set; } = null!;
    public string Body { get; set; } = null!;
    public DateTime ScheduledAt { get; set; }
    public bool IsSent { get; set; }
    public DateTime? SentAt { get; set; }
}
