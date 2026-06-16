namespace BeautySalonCRM.Domain.DTOs;

public class CreatePackageRequest
{
    public string Name { get; set; } = null!;
    public string Description { get; set; } = null!;
    public decimal Price { get; set; }
    public int SessionsAllowed { get; set; }
}
