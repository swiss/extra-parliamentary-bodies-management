using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class CommitteeTypeBuilder
{

    private Guid _id;
    private int _ogdId;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private string _uri;
    private readonly bool _isDeleted;
    private string _textDe;
    private readonly string _textFr;
    private readonly string _textIt;
    private readonly string _textRm;
    private string _descriptionDe;
    private string _descriptionFr;
    private string _descriptionIt;
    private string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;
    private double _femaleThreshold;
    private double _maleThreshold;
    private int? _germanMinimalThreshold;
    private int? _frenchMinimalThreshold;
    private int? _italianMinimalThreshold;
    private int? _romanshMinimalThreshold;
    private double? _germanThresholdPercentage;
    private double? _frenchThresholdPercentage;
    private double? _italianThresholdPercentage;
    private double? _romanshThresholdPercentage;

    public CommitteeTypeBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _ogdId = TestDataDefaults.NextInt();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _uri = TestDataDefaults.NextUrl();
        _isDeleted = false;
        _textDe = TestDataDefaults.NextText();
        _textFr = TestDataDefaults.NextText();
        _textIt = TestDataDefaults.NextText();
        _textRm = TestDataDefaults.NextText();
        _descriptionDe = TestDataDefaults.NextText();
        _descriptionFr = TestDataDefaults.NextText();
        _descriptionIt = TestDataDefaults.NextText();
        _descriptionRm = TestDataDefaults.NextText();
        _sort = TestDataDefaults.NextInt();
        _oldId = TestDataDefaults.NextInt();
        _femaleThreshold = TestDataDefaults.NextDouble();
        _maleThreshold = TestDataDefaults.NextDouble();
        _germanMinimalThreshold = TestDataDefaults.NextInt();
        _frenchMinimalThreshold = TestDataDefaults.NextInt();
        _italianMinimalThreshold = TestDataDefaults.NextInt();
        _romanshMinimalThreshold = TestDataDefaults.NextInt();
        _germanThresholdPercentage = TestDataDefaults.NextDouble();
        _frenchThresholdPercentage = TestDataDefaults.NextDouble();
        _italianThresholdPercentage = TestDataDefaults.NextDouble();
        _romanshThresholdPercentage = TestDataDefaults.NextDouble();
    }

    public CommitteeTypeBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public CommitteeTypeBuilder WithOgdId(int id)
    {
        _ogdId = id;
        return this;
    }

    public CommitteeTypeBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public CommitteeTypeBuilder WithGermanText(string text)
    {
        _textDe = text;
        return this;
    }

    public CommitteeTypeBuilder WithGermanDescription(string description)
    {
        _descriptionDe = description;
        return this;
    }

    public CommitteeTypeBuilder WithFrenchDescription(string description)
    {
        _descriptionFr = description;
        return this;
    }

    public CommitteeTypeBuilder WithItalianDescription(string description)
    {
        _descriptionIt = description;
        return this;
    }

    public CommitteeTypeBuilder WithRomanshDescription(string description)
    {
        _descriptionRm = description;
        return this;
    }

    public CommitteeTypeBuilder WithFemaleAndMaleThreshold(double female, double male)
    {
        _femaleThreshold = female;
        _maleThreshold = male;
        return this;
    }

    public CommitteeTypeBuilder WithLanguagesThreshold(int? german, int? french, int? italian, int? romansh)
    {
        _germanMinimalThreshold = german;
        _frenchMinimalThreshold = french;
        _italianMinimalThreshold = italian;
        _romanshMinimalThreshold = romansh;
        return this;
    }

    public CommitteeTypeBuilder WithLanguagesPercentageThreshold(double? german, double? french, double? italian, double? romansh)
    {
        _germanThresholdPercentage = german;
        _frenchThresholdPercentage = french;
        _italianThresholdPercentage = italian;
        _romanshThresholdPercentage = romansh;
        return this;
    }

    public CommitteeType Build()
    {
        return new CommitteeType
        {
            Id = _id,
            OgdId = _ogdId,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            Uri = _uri,
            IsDeleted = _isDeleted,
            TextDe = _textDe,
            TextFr = _textFr,
            TextIt = _textIt,
            TextRm = _textRm,
            DescriptionDe = _descriptionDe,
            DescriptionFr = _descriptionFr,
            DescriptionIt = _descriptionIt,
            DescriptionRm = _descriptionRm,
            Sort = _sort,
            OldId = _oldId,
            FemaleThreshold = _femaleThreshold,
            MaleThreshold = _maleThreshold,
            GermanMinimalThreshold = _germanMinimalThreshold,
            FrenchMinimalThreshold = _frenchMinimalThreshold,
            ItalianMinimalThreshold = _italianMinimalThreshold,
            RomanshMinimalThreshold = _romanshMinimalThreshold,
            GermanThresholdPercentage = _germanThresholdPercentage,
            FrenchThresholdPercentage = _frenchThresholdPercentage,
            ItalianThresholdPercentage = _italianThresholdPercentage,
            RomanshThresholdPercentage = _romanshThresholdPercentage
        };
    }
}
