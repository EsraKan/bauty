namespace BeautySalonCRM.Domain.DTOs;

public class ReminderRuleDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public string RuleType { get; set; } = null!;
    public int DaysBefore { get; set; }
    public bool IsEnabled { get; set; }
    public string Channel { get; set; } = null!;
    public string MessageTemplate { get; set; } = null!;
}
