using BeautySalonCRM.Domain.Enums;

namespace BeautySalonCRM.Domain.Models;

public class Package
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public Guid ServiceItemId { get; set; }
    public ServiceItem ServiceItem { get; set; } = null!;
    public string Name { get; set; } = null!;
    public int TotalSessions { get; set; }
    public int RemainingSessions { get; set; }
    public int CompletedSessions { get; set; }
    public int FrequencyDays { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime? ExpirationDate { get; set; }
    public PackageStatus Status { get; set; } = PackageStatus.Active;
    public decimal Price { get; set; }
    public IList<PackageSession> Sessions { get; set; } = new List<PackageSession>();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
