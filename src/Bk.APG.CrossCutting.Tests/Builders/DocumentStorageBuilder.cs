using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class DocumentStorageBuilder
{

    private Guid _id;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private string _documentName;
    private string _documentStorageId;

    public DocumentStorageBuilder()
    {
        _id = Guid.NewGuid();
        _created = TestValues.PastDateTime();
        _createdBy = TestValues.NextEmail();
        _modified = TestValues.PastDateTime();
        _modifiedBy = TestValues.NextEmail();
        _documentName = TestValues.NextString();
        _documentStorageId = TestValues.NextString();
    }

    public DocumentStorageBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public DocumentStorageBuilder WithDisplayName(string documentName)
    {
        _documentName = documentName;
        return this;
    }

    public DocumentStorageBuilder WithDocumentStorageId(string documentStorageId)
    {
        _documentStorageId = documentStorageId;
        return this;
    }

    public DocumentStorage Build()
    {
        return new DocumentStorage
        {
            Id = _id,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            DocumentName = _documentName,
            DocumentStorageId = _documentStorageId
        };
    }
}
