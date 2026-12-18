using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class WorklistTaskTypeBuilder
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
    private string _descriptionDe;
    private readonly string _descriptionFr;
    private readonly string _descriptionIt;
    private readonly string _descriptionRm;
    private readonly int _sort;
    private readonly int _oldId;
    private bool _canBeCreatedManually;

    public WorklistTaskTypeBuilder()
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
        _canBeCreatedManually = true;
    }

    public WorklistTaskTypeBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public WorklistTaskTypeBuilder WithUri(string uri)
    {
        _uri = uri;
        return this;
    }

    public WorklistTaskTypeBuilder WithGermanText(string text)
    {
        _textDe = text;
        return this;
    }

    public WorklistTaskTypeBuilder WithGermanDescription(string description)
    {
        _descriptionDe = description;
        return this;
    }

    public WorklistTaskTypeBuilder WithCanBeCreatedManually(bool canBeCreatedManually)
    {
        _canBeCreatedManually = canBeCreatedManually;
        return this;
    }

    public WorklistTaskType Build()
    {
        return new WorklistTaskType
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
            CanBeCreatedManually = _canBeCreatedManually
        };
    }
}
