namespace BeautySalonCRM.Domain.DTOs;

public class PackageDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = null!;
    public Guid ServiceItemId { get; set; }
    public string ServiceName { get; set; } = null!;
    public string Name { get; set; } = null!;
    public int TotalSessions { get; set; }
    public int RemainingSessions { get; set; }
    public int CompletedSessions { get; set; }
    public int FrequencyDays { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime? ExpirationDate { get; set; }
    public string Status { get; set; } = null!;
    public decimal Price { get; set; }
}
