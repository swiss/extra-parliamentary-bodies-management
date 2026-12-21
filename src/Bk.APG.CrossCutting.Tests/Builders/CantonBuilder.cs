using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class CantonBuilder
{

    private Guid _id;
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
    private readonly string _descriptionDe;
    private readonly string _descriptionFr;
    private readonly string _descriptionIt;
    private readonly string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;
    private readonly string? _region;

    public CantonBuilder()
    {
        _id = Guid.NewGuid();
        _created = TestValues.PastDateTime();
        _createdBy = TestValues.NextEmail();
        _modified = TestValues.PastDateTime();
        _modifiedBy = TestValues.NextEmail();
        _uri = TestValues.NextUrl();
        _isDeleted = false;
        _textDe = TestValues.NextText();
        _textFr = TestValues.NextText();
        _textIt = TestValues.NextText();
        _textRm = TestValues.NextText();
        _descriptionDe = TestValues.NextText();
        _descriptionFr = TestValues.NextText();
        _descriptionIt = TestValues.NextText();
        _descriptionRm = TestValues.NextText();
        _sort = TestValues.NextInt();
        _oldId = TestValues.NextInt();
        _region = TestValues.NextText();
    }

    public CantonBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public CantonBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public CantonBuilder WithTextDe(string textDe)
    {
        _textDe = textDe;
        return this;
    }

    public Canton Build()
    {
        return new Canton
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
            DescriptionDe = _descriptionDe,
            DescriptionFr = _descriptionFr,
            DescriptionIt = _descriptionIt,
            DescriptionRm = _descriptionRm,
            Sort = _sort,
            OldId = _oldId,
            Region = _region
        };
    }
}
