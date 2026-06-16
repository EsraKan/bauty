namespace BeautySalonCRM.Domain.DTOs;

public class AppointmentDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = null!;
    public Guid EmployeeId { get; set; }
    public string EmployeeName { get; set; } = null!;
    public Guid ServiceItemId { get; set; }
    public string ServiceName { get; set; } = null!;
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public string Status { get; set; } = null!;
    public string? Notes { get; set; }
    public decimal Price { get; set; }
}
