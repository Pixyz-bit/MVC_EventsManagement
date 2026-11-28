namespace MVC_QCUEventsManagement.ViewModels.Student;

public sealed record StudentDashboardEvent(int Id, string Title, string? Description, string Venue, DateTime Start, DateTime End,
    DateOnly RegStart, DateOnly RegEnd, int SeatsAvailable, string Status, string Category, string? CancellationReason,
    bool HasBanner, IReadOnlyList<string> Sponsors, string? PassReference, bool CheckedIn,
    int? RegistrationId, bool CanCancel, int Capacity)
{
    public string TimeRange => Start.Date == End.Date ? $"{Start:h:mm tt} to {End:h:mm tt}" : $"{Start:MMMM d, yyyy, h:mm tt} to {End:MMMM d, yyyy, h:mm tt}";

    public string BannerFallback => EventImages.DefaultBanner;
}
