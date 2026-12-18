using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class AppointmentDecisionBuilder
{
    private Guid _id;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private readonly DateOnly _appointmentDecisionDate;
    private readonly string? _text;
    private readonly string? _link;
    private DocumentStorage? _fileReferenceGerman;
    private Guid? _fileReferenceGermanId;
    private DocumentStorage? _fileReferenceFrench;
    private Guid? _fileReferenceFrenchId;
    private DocumentStorage? _fileReferenceItalian;
    private Guid? _fileReferenceItalianId;
    private DocumentStorage? _fileReferenceRomansh;
    private Guid? _fileReferenceRomanshId;
    private DocumentStorage? _originalDocument;
    private Guid? _originalDocumentId;
    private Guid _committeeId;
    private Committee? _committee;
    private Guid? _appointmentDecisionTypeId;
    private AppointmentDecisionType? _appointmentDecisionType;
    private Guid? _appointmentDecisionLinkTypeId;
    private AppointmentDecisionLinkType? _appointmentDecisionLinkType;
    private readonly int _oldId;

    public AppointmentDecisionBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _appointmentDecisionDate = DateOnly.FromDateTime(TestDataDefaults.PastDateTime());
        _text = TestDataDefaults.NextCompanyName();
        _link = TestDataDefaults.NextStreet();
        _fileReferenceGermanId = TestDataDefaults.NextGuid();
        _fileReferenceGerman = new DocumentStorageBuilder().WithId((Guid)_fileReferenceGermanId).Build();
        _fileReferenceFrenchId = TestDataDefaults.NextGuid();
        _fileReferenceItalianId = TestDataDefaults.NextGuid();
        _fileReferenceRomanshId = TestDataDefaults.NextGuid();
        _committeeId = TestDataDefaults.NextGuid();
        _appointmentDecisionTypeId = TestDataDefaults.NextGuid();
        _appointmentDecisionLinkTypeId = TestDataDefaults.NextGuid();
        _oldId = TestDataDefaults.NextInt();
    }

    public AppointmentDecisionBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public AppointmentDecisionBuilder WithCommitteeId(Guid committeeId)
    {
        _committeeId = committeeId;
        return this;
    }

    public AppointmentDecisionBuilder WithCommittee(Committee committee)
    {
        ArgumentNullException.ThrowIfNull(committee);

        _committeeId = committee.Id;
        _committee = committee;
        return this;
    }

    public AppointmentDecisionBuilder WithAppointmentDecisionType(AppointmentDecisionType? appointmentDecisionType)
    {
        _appointmentDecisionTypeId = appointmentDecisionType?.Id;
        _appointmentDecisionType = appointmentDecisionType;
        return this;
    }

    public AppointmentDecisionBuilder WithAppointmentDecisionLinkType(AppointmentDecisionLinkType? appointmentDecisionLinkType)
    {
        _appointmentDecisionLinkTypeId = appointmentDecisionLinkType?.Id;
        _appointmentDecisionLinkType = appointmentDecisionLinkType;
        return this;
    }

    public AppointmentDecisionBuilder WithFileReferenceGerman(DocumentStorage? document)
    {
        _fileReferenceGerman = document;
        _fileReferenceGermanId = document?.Id;
        return this;
    }

    public AppointmentDecisionBuilder WithFileReferenceFrench(DocumentStorage? document)
    {
        _fileReferenceFrench = document;
        _fileReferenceFrenchId = document?.Id;
        return this;
    }

    public AppointmentDecisionBuilder WithFileReferenceItalian(DocumentStorage? document)
    {
        _fileReferenceItalian = document;
        _fileReferenceItalianId = document?.Id;
        return this;
    }

    public AppointmentDecisionBuilder WithFileReferenceRomansh(DocumentStorage? document)
    {
        _fileReferenceRomansh = document;
        _fileReferenceRomanshId = document?.Id;
        return this;
    }

    public AppointmentDecisionBuilder WithOriginalDocument(DocumentStorage document)
    {
        ArgumentNullException.ThrowIfNull(document);

        _originalDocument = document;
        _originalDocumentId = document.Id;
        return this;
    }

    public AppointmentDecision Build()
    {
        return new AppointmentDecision
        {
            Id = _id,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            Committee = _committee!,
            CommitteeId = _committeeId,
            AppointmentDecisionTypeId = _appointmentDecisionTypeId,
            AppointmentDecisionType = _appointmentDecisionType,
            AppointmentDecisionLinkTypeId = _appointmentDecisionLinkTypeId,
            AppointmentDecisionLinkType = _appointmentDecisionLinkType,
            AppointmentDecisionDate = _appointmentDecisionDate,
            Text = _text,
            Link = _link,
            FileReferenceGermanId = _fileReferenceGermanId,
            FileReferenceGerman = _fileReferenceGerman,
            FileReferenceFrenchId = _fileReferenceFrenchId,
            FileReferenceFrench = _fileReferenceFrench,
            FileReferenceItalianId = _fileReferenceItalianId,
            FileReferenceItalian = _fileReferenceItalian,
            FileReferenceRomanshId = _fileReferenceRomanshId,
            FileReferenceRomansh = _fileReferenceRomansh,
            OriginalDocumentId = _originalDocumentId,
            OriginalDocument = _originalDocument,
            OldId = _oldId
        };
    }
}
