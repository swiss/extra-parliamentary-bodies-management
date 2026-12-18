using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class MembershipAdditionBuilder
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
    private string _textRm;
    private string _descriptionDe;
    private string _descriptionFr;
    private string _descriptionIt;
    private string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;

    public MembershipAdditionBuilder()
    {
        _id = Guid.NewGuid();
        _created = TestValues.PastDateTime();
        _createdBy = TestValues.NextEmail();
        _modified = TestValues.PastDateTime();
        _modifiedBy = TestValues.NextEmail();
        _uri = TestValues.NextUrl();
        _isDeleted = false;
        _textDe = TestValues.NextString();
        _textFr = TestValues.NextString();
        _textIt = TestValues.NextString();
        _textRm = TestValues.NextString();
        _descriptionDe = TestValues.NextString();
        _descriptionFr = TestValues.NextString();
        _descriptionIt = TestValues.NextString();
        _descriptionRm = TestValues.NextString();
        _sort = TestValues.NextInt();
        _oldId = TestValues.NextInt();
    }

    public MembershipAdditionBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public MembershipAdditionBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public MembershipAdditionBuilder WithGermanText(string text)
    {
        _textDe = text;
        return this;
    }

    public MembershipAdditionBuilder WithFrenchText(string text)
    {
        _textFr = text;
        return this;
    }

    public MembershipAdditionBuilder WithItalianText(string text)
    {
        _textIt = text;
        return this;
    }

    public MembershipAdditionBuilder WithRomanshText(string text)
    {
        _textRm = text;
        return this;
    }

    public MembershipAdditionBuilder WithGermanDescription(string description)
    {
        _descriptionDe = description;
        return this;
    }

    public MembershipAdditionBuilder WithFrenchDescription(string description)
    {
        _descriptionFr = description;
        return this;
    }

    public MembershipAdditionBuilder WithItalianDescription(string description)
    {
        _descriptionIt = description;
        return this;
    }

    public MembershipAdditionBuilder WithRomanshDescription(string description)
    {
        _descriptionRm = description;
        return this;
    }

    public MembershipAddition Build()
    {
        return new MembershipAddition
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
            OldId = _oldId
        };
    }
}
