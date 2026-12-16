using System.ComponentModel.DataAnnotations;

namespace Bk.APG.CrossCutting.Configuration;

// Separate from FrontendOptions, which is served to anonymous users; the license key is only served to signed-in users.
public class FroalaOptions
{
    public const string SectionKey = FrontendOptions.SectionKey;

    [Required]
    public required string FroalaKey { get; init; }
}
