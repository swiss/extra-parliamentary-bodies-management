using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class LegislaturePeriodBuilder
{
    private Guid _id;
    private DateOnly _electionDate;
    private DateOnly _startDate;
    private DateOnly _endDate;
    private string _textDe;

    public LegislaturePeriodBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _electionDate = TestDataDefaults.PastDateOnly();
        _startDate = TestDataDefaults.PastDateOnly();
        _endDate = TestDataDefaults.FutureDateOnly();
        _textDe = TestDataDefaults.NextString();
    }

    public LegislaturePeriodBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public LegislaturePeriodBuilder WithElectionDate(DateOnly electionDate)
    {
        _electionDate = electionDate;
        return this;
    }

    public LegislaturePeriodBuilder WithStartDate(DateOnly startDate)
    {
        _startDate = startDate;
        return this;
    }

    public LegislaturePeriodBuilder WithEndDate(DateOnly endDate)
    {
        _endDate = endDate;
        return this;
    }

    public LegislaturePeriodBuilder WithText(string text)
    {
        _textDe = text;
        return this;
    }

    public LegislaturePeriod Build()
    {
        return new LegislaturePeriod
        {
            Id = _id,
            ElectionDate = _electionDate,
            StartDate = _startDate,
            EndDate = _endDate,
            TextDe = _textDe,
            TextFr = string.Empty,
            TextIt = string.Empty,
            TextRm = string.Empty,
            DescriptionDe = string.Empty,
            DescriptionFr = string.Empty,
            DescriptionIt = string.Empty,
            DescriptionRm = string.Empty,
            Uri = string.Empty,
            Created = default,
            CreatedBy = string.Empty,
            Modified = default,
            ModifiedBy = string.Empty,
            IsDeleted = false,
            Sort = 0
        };
    }
}
