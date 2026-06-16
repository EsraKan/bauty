using BeautySalonCRM.Domain.Enums;

namespace BeautySalonCRM.Domain.Models;

public class ReminderRule
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public ReminderRuleType RuleType { get; set; }
    public int DaysBefore { get; set; }
    public bool IsEnabled { get; set; } = true;
    public string Channel { get; set; } = "Email";
    public string MessageTemplate { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
