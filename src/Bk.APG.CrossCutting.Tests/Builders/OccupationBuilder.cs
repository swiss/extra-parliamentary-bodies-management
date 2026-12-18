using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class OccupationBuilder
{

    private Guid _id;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private string _uri;
    private readonly bool _isDeleted;
    private string _textDe;
    private string _textFr;
    private string _textIt;
    private readonly string _textRm;
    private string _textFemaleDe;
    private string _textFemaleFr;
    private string _textFemaleIt;
    private readonly string _textFemaleRm;
    private string _descriptionDe;
    private string _descriptionFr;
    private string _descriptionIt;
    private readonly string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;

    public OccupationBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _uri = TestDataDefaults.NextUrl();
        _isDeleted = false;
        _textDe = TestDataDefaults.NextString();
        _textFr = TestDataDefaults.NextString();
        _textIt = TestDataDefaults.NextString();
        _textRm = TestDataDefaults.NextString();
        _textFemaleDe = TestDataDefaults.NextString();
        _textFemaleFr = TestDataDefaults.NextString();
        _textFemaleIt = TestDataDefaults.NextString();
        _textFemaleRm = TestDataDefaults.NextString();
        _descriptionDe = TestDataDefaults.NextString();
        _descriptionFr = TestDataDefaults.NextString();
        _descriptionIt = TestDataDefaults.NextString();
        _descriptionRm = TestDataDefaults.NextString();
        _sort = TestDataDefaults.NextInt();
        _oldId = TestDataDefaults.NextInt();
    }

    public OccupationBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public OccupationBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public OccupationBuilder WithGermanText(string text)
    {
        _textDe = text;
        return this;
    }

    public OccupationBuilder WithGermanDescription(string description)
    {
        _descriptionDe = description;
        return this;
    }

    public OccupationBuilder WithFrenchText(string text)
    {
        _textFr = text;
        return this;
    }

    public OccupationBuilder WithFrenchDescription(string description)
    {
        _descriptionFr = description;
        return this;
    }

    public OccupationBuilder WithItalianText(string text)
    {
        _textIt = text;
        return this;
    }

    public OccupationBuilder WithItalianDescription(string description)
    {
        _descriptionIt = description;
        return this;
    }

    public OccupationBuilder WithGermanFemaleText(string text)
    {
        _textFemaleDe = text;
        return this;
    }

    public OccupationBuilder WithFrenchFemaleText(string text)
    {
        _textFemaleFr = text;
        return this;
    }

    public OccupationBuilder WithItalianFemaleText(string text)
    {
        _textFemaleIt = text;
        return this;
    }

    public Occupation Build()
    {
        return new Occupation
        {
            Id = _id,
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
            TextFemaleDe = _textFemaleDe,
            TextFemaleFr = _textFemaleFr,
            TextFemaleIt = _textFemaleIt,
            TextFemaleRm = _textFemaleRm,
            DescriptionDe = _descriptionDe,
            DescriptionFr = _descriptionFr,
            DescriptionIt = _descriptionIt,
            DescriptionRm = _descriptionRm,
            Sort = _sort,
            OldId = _oldId,
        };
    }
}
