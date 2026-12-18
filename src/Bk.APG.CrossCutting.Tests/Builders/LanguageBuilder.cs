using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class LanguageBuilder
{

    private Guid _id;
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
    private readonly string _descriptionDe;
    private readonly string _descriptionFr;
    private readonly string _descriptionIt;
    private readonly string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;

    public LanguageBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _uri = TestDataDefaults.NextUrl();
        _isDeleted = false;
        _textDe = TestDataDefaults.NextWord();
        _textFr = TestDataDefaults.NextWord();
        _textIt = TestDataDefaults.NextWord();
        _textRm = TestDataDefaults.NextWord();
        _descriptionDe = TestDataDefaults.NextText();
        _descriptionFr = TestDataDefaults.NextText();
        _descriptionIt = TestDataDefaults.NextText();
        _descriptionRm = TestDataDefaults.NextText();
        _sort = TestDataDefaults.NextInt();
        _oldId = TestDataDefaults.NextInt();
    }

    public LanguageBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public LanguageBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public Language Build()
    {
        return new Language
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
