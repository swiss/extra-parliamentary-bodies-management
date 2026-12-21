using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class SalutationBuilder
{

    private Guid _id;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private readonly string _uri;
    private readonly bool _isDeleted;
    private readonly string _textDe;
    private readonly string _textFr;
    private readonly string _textIt;
    private readonly string _textRm;
    private string _descriptionDe;
    private string _descriptionFr;
    private string _descriptionIt;
    private string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;
    private Guid? _genderId;

    public SalutationBuilder()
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
        _genderId = Guid.NewGuid();
    }

    public SalutationBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public SalutationBuilder WithGender(Guid id)
    {
        _genderId = id;
        return this;
    }

    public SalutationBuilder WithDescriptionDe(string description)
    {
        _descriptionDe = description;
        return this;
    }

    public SalutationBuilder WithDescriptionFr(string description)
    {
        _descriptionFr = description;
        return this;
    }

    public SalutationBuilder WithDescriptionIt(string description)
    {
        _descriptionIt = description;
        return this;
    }

    public SalutationBuilder WithDescriptionRm(string description)
    {
        _descriptionRm = description;
        return this;
    }

    public Salutation Build()
    {
        return new Salutation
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
            GenderId = _genderId
        };
    }
}
