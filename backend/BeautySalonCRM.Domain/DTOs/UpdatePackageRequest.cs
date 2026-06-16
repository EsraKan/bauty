namespace BeautySalonCRM.Domain.DTOs;

public class UpdatePackageRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public decimal? Price { get; set; }
    public int? SessionsAllowed { get; set; }
}
