using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class FunctionBuilder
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
    private string _textFemaleDe = "_textFemaleDe";
    private readonly string _textFemaleFr = "_textFemaleFr";
    private readonly string _textFemaleIt = "_textFemaleIt";
    private readonly string _textFemaleRm = "_textFemaleRm";
    private string _descriptionDe;
    private readonly string _descriptionFr;
    private readonly string _descriptionIt;
    private readonly string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;

    public FunctionBuilder()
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
    }

    public FunctionBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public FunctionBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public FunctionBuilder WithGermanText(string text)
    {
        _textDe = text;
        return this;
    }

    public FunctionBuilder WithGermanFemaleText(string text)
    {
        _textFemaleDe = text;
        return this;
    }

    public FunctionBuilder WithGermanDescription(string description)
    {
        _descriptionDe = description;
        return this;
    }

    public Function Build()
    {
        return new Function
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
            OldId = _oldId
        };
    }
}
