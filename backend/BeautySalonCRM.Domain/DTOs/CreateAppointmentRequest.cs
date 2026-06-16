namespace BeautySalonCRM.Domain.DTOs;

public class CreateAppointmentRequest
{
    public Guid CustomerId { get; set; }
    public Guid ServiceId { get; set; }
    public DateTime Date { get; set; }
    public string? Notes { get; set; }
}
