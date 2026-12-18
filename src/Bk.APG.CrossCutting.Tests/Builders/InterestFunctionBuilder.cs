using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class InterestFunctionBuilder
{

    private Guid _id;
    private int _ogdId;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private string _uri;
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

    public InterestFunctionBuilder()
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
    }

    public InterestFunctionBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public InterestFunctionBuilder WithOgdId(int ogdId)
    {
        _ogdId = ogdId;
        return this;
    }

    public InterestFunctionBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public InterestFunctionBuilder WithDescriptionDe(string descriptionDe)
    {
        _descriptionDe = descriptionDe;
        return this;
    }

    public InterestFunctionBuilder WithDescriptionFr(string descriptionFr)
    {
        _descriptionFr = descriptionFr;
        return this;
    }

    public InterestFunctionBuilder WithDescriptionIt(string descriptionIt)
    {
        _descriptionIt = descriptionIt;
        return this;
    }

    public InterestFunctionBuilder WithDescriptionRm(string descriptionRm)
    {
        _descriptionRm = descriptionRm;
        return this;
    }

    public InterestFunction Build()
    {
        return new InterestFunction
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
            OldId = _oldId
        };
    }
}
