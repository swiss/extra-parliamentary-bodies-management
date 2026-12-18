using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class CommitteeBuilder
{

    private Guid _id;
    private int _ogdId;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private DateOnly _beginDate;
    private DateOnly? _endDate;
    private int _committeeNumber;
    private string _descriptionGerman;
    private string _descriptionFrench;
    private string _descriptionItalian;
    private string _descriptionRomansh;
    private Department? _department;
    private Guid _departmentId;
    private Office? _office;
    private Guid _officeId;
    private CommitteeLevel? _committeeLevel;
    private Guid _committeeLevelId;
    private CommitteeType? _committeeType;
    private Guid _committeeTypeId;
    private readonly string _oldLegalForm;
    private readonly string _legalBase;
    private readonly bool _releaseGeneralElection;
    private readonly bool _federalLawEstablishment;
    private bool _marketOrientated;
    private bool _supervisionDuty;
    private TermOfOffice? _termOfOffice;
    private Guid _termOfOfficeId;
    private TermOfOfficeDate? _termOfOfficeDate;
    private bool _termOfOfficeDateSpecified;
    private Guid _termOfOfficeDateId;
    private int _minimalMembers;
    private int _maximalMembers;
    private readonly int _vacanciesGeneralElection;
    private readonly bool _additionalAuthorityMembers;
    private string _linkAuthorityWebsite;
    private readonly string _remarksBaseData;
    private readonly string _remarksBaseDataAdmin;
    private string? _linkHomepageGerman;
    private string? _linkHomepageFrench;
    private string? _linkHomepageItalian;
    private string? _linkHomepageRomansh;
    private readonly bool _isDeleted;
    private readonly List<Membership> _memberships;
    private readonly List<ContactPoint> _contactPoints;
    private readonly List<GeneralElectionCommittee> _generalElectionCommittees;
    private EiamAssignment? _eiamAssignment;
    private readonly Guid _eiamAssignmentId;
    private bool _federalInstitution;

    private readonly uint _rowVersion;

    public CommitteeBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _ogdId = TestDataDefaults.NextInt();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _beginDate = TestDataDefaults.PastDateOnly();
        _endDate = TestDataDefaults.FutureDateOnly();
        _committeeNumber = TestDataDefaults.NextInt();
        _descriptionGerman = TestDataDefaults.NextText();
        _descriptionFrench = TestDataDefaults.NextText();
        _descriptionItalian = TestDataDefaults.NextText();
        _descriptionRomansh = TestDataDefaults.NextText();
        _departmentId = TestDataDefaults.NextGuid();
        _officeId = TestDataDefaults.NextGuid();
        _committeeLevelId = TestDataDefaults.NextGuid();
        _committeeTypeId = TestDataDefaults.NextGuid();
        _oldLegalForm = TestDataDefaults.NextString();
        _legalBase = TestDataDefaults.NextString();
        _releaseGeneralElection = TestDataDefaults.NextBool();
        _federalLawEstablishment = TestDataDefaults.NextBool();
        _marketOrientated = TestDataDefaults.NextBool();
        _supervisionDuty = TestDataDefaults.NextBool();
        _termOfOfficeId = TestDataDefaults.NextGuid();
        _termOfOfficeDateId = TestDataDefaults.NextGuid();
        _minimalMembers = TestDataDefaults.NextInt();
        _maximalMembers = TestDataDefaults.NextInt();
        _vacanciesGeneralElection = TestDataDefaults.NextInt();
        _additionalAuthorityMembers = TestDataDefaults.NextBool();
        _linkAuthorityWebsite = TestDataDefaults.NextString();
        _remarksBaseData = TestDataDefaults.NextString();
        _remarksBaseDataAdmin = TestDataDefaults.NextString();
        _linkHomepageGerman = TestDataDefaults.NextString();
        _linkHomepageFrench = TestDataDefaults.NextString();
        _linkHomepageItalian = TestDataDefaults.NextString();
        _linkHomepageRomansh = TestDataDefaults.NextString();
        _isDeleted = false;
        _memberships = [];
        _contactPoints = [];
        _rowVersion = TestDataDefaults.NextUInt();
        _generalElectionCommittees = [];
        _eiamAssignmentId = TestDataDefaults.NextGuid();
    }

    public CommitteeBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public CommitteeBuilder WithOgdId(int id)
    {
        _ogdId = id;
        return this;
    }

    public CommitteeBuilder WithOldId(int oldId)
    {
        _committeeNumber = oldId;
        return this;
    }

    public CommitteeBuilder WithBeginDate(DateOnly beginDate)
    {
        _beginDate = beginDate;
        return this;
    }

    public CommitteeBuilder WithEndDate(DateOnly? endDate)
    {
        _endDate = endDate;
        return this;
    }

    public CommitteeBuilder WithGermanDescription(string description)
    {
        _descriptionGerman = description;
        return this;
    }

    public CommitteeBuilder WithFrenchDescription(string description)
    {
        _descriptionFrench = description;
        return this;
    }

    public CommitteeBuilder WithItalianDescription(string description)
    {
        _descriptionItalian = description;
        return this;
    }

    public CommitteeBuilder WithRomanschDescription(string description)
    {
        _descriptionRomansh = description;
        return this;
    }

    public CommitteeBuilder WithCommitteeLevelId(Guid id)
    {
        _committeeLevelId = id;
        return this;
    }

    public CommitteeBuilder WithCommitteeLevel(CommitteeLevel committeeLevel)
    {
        ArgumentNullException.ThrowIfNull(committeeLevel);

        _committeeLevel = committeeLevel;
        _committeeLevelId = committeeLevel.Id;
        return this;
    }

    public CommitteeBuilder WithCommitteeTypeId(Guid id)
    {
        _committeeTypeId = id;
        return this;
    }

    public CommitteeBuilder WithCommitteeType(CommitteeType committeeType)
    {
        ArgumentNullException.ThrowIfNull(committeeType);

        _committeeType = committeeType;
        _committeeTypeId = committeeType.Id;
        return this;
    }

    public CommitteeBuilder WithTermOfOfficeId(Guid id)
    {
        _termOfOfficeId = id;
        return this;
    }

    public CommitteeBuilder WithTermOfOffice(TermOfOffice termOfOffice)
    {
        ArgumentNullException.ThrowIfNull(termOfOffice);

        _termOfOffice = termOfOffice;
        _termOfOfficeId = termOfOffice.Id;
        return this;
    }

    public CommitteeBuilder WithTermOfOfficeDate(TermOfOfficeDate? termOfOfficeDate)
    {
        _termOfOfficeDate = termOfOfficeDate;
        _termOfOfficeDateSpecified = true;

        if (termOfOfficeDate is not null)
        {
            _termOfOfficeDateId = termOfOfficeDate.Id;
        }

        return this;
    }

    public CommitteeBuilder WithDepartment(Department department)
    {
        ArgumentNullException.ThrowIfNull(department);

        _department = department;
        _departmentId = department.Id;
        return this;
    }

    public CommitteeBuilder WithOfficeId(Guid id)
    {
        _officeId = id;
        return this;
    }

    public CommitteeBuilder WithOffice(Office office)
    {
        ArgumentNullException.ThrowIfNull(office);

        _office = office;
        _officeId = office.Id;
        return this;
    }

    public CommitteeBuilder WithMarketOrientated(bool marketOrientated)
    {
        _marketOrientated = marketOrientated;
        return this;
    }

    public CommitteeBuilder WithSupervisionDuty(bool supervisionDuty)
    {
        _supervisionDuty = supervisionDuty;
        return this;
    }

    public CommitteeBuilder WithMinimalMembers(int minimalMembers)
    {
        _minimalMembers = minimalMembers;
        return this;
    }

    public CommitteeBuilder WithMaximalMember(int maximalMember)
    {
        _maximalMembers = maximalMember;
        return this;
    }

    public CommitteeBuilder WithMembership(Membership membership)
    {
        _memberships.Add(membership);
        return this;
    }

    public CommitteeBuilder WithLinkAuthorityWebsite(string website)
    {
        _linkAuthorityWebsite = website;
        return this;
    }

    public CommitteeBuilder WithContactPoint(ContactPoint contactPoint)
    {
        _contactPoints.Add(contactPoint);
        return this;
    }

    public CommitteeBuilder WithGeneralElectionCommittee(GeneralElectionCommittee generalElectionCommittee)
    {
        _generalElectionCommittees.Add(generalElectionCommittee);
        return this;
    }

    public CommitteeBuilder WithGermanLinkHomepage(string link)
    {
        _linkHomepageGerman = link;
        return this;
    }

    public CommitteeBuilder WithFrenchLinkHomepage(string link)
    {
        _linkHomepageFrench = link;
        return this;
    }

    public CommitteeBuilder WithItalianLinkHomepage(string link)
    {
        _linkHomepageItalian = link;
        return this;
    }

    public CommitteeBuilder WithRomanshLinkHomepage(string link)
    {
        _linkHomepageRomansh = link;
        return this;
    }

    public CommitteeBuilder WithEiamAssignment(EiamAssignment eiamAssignment)
    {
        ArgumentNullException.ThrowIfNull(eiamAssignment);

        _eiamAssignment = eiamAssignment;
        return this;
    }

    public CommitteeBuilder WithFederalInstitution(bool federalInstitution)
    {
        _federalInstitution = federalInstitution;
        return this;
    }

    public Committee Build()
    {
        return new Committee
        {
            Id = _id,
            OgdId = _ogdId,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            BeginDate = _beginDate,
            EndDate = _endDate,
            CommitteeNumber = _committeeNumber,
            DescriptionGerman = _descriptionGerman,
            DescriptionFrench = _descriptionFrench,
            DescriptionItalian = _descriptionItalian,
            DescriptionRomansh = _descriptionRomansh,
            DepartmentId = _departmentId,
            Department = _department ?? new DepartmentBuilder().WithId(_departmentId).Build(),
            OfficeId = _officeId,
            Office = _office ?? new OfficeBuilder().WithId(_officeId).Build(),
            CommitteeLevelId = _committeeLevelId,
            CommitteeLevel = _committeeLevel ?? new CommitteeLevelBuilder().WithId(_committeeLevelId).Build(),
            CommitteeTypeId = _committeeTypeId,
            CommitteeType = _committeeType ?? new CommitteeTypeBuilder().WithId(_committeeTypeId).Build(),
            LegalBase = _legalBase,
            LegalForm = new LegalFormBuilder().Build(),
            OldLegalForm = _oldLegalForm,
            ReleaseGeneralElection = _releaseGeneralElection,
            FederalLawEstablishment = _federalLawEstablishment,
            MarketOrientated = _marketOrientated,
            SupervisionDuty = _supervisionDuty,
            TermOfOfficeId = _termOfOfficeId,
            TermOfOffice = _termOfOffice ?? new TermOfOfficeBuilder().WithId(_termOfOfficeId).Build(),
            TermOfOfficeDateId = _termOfOfficeDateId,
            TermOfOfficeDate = _termOfOfficeDateSpecified ? _termOfOfficeDate : new TermOfOfficeDateBuilder().WithId(_termOfOfficeDateId).Build(),
            MinimalMembers = _minimalMembers,
            MaximalMembers = _maximalMembers,
            VacanciesGeneralElection = _vacanciesGeneralElection,
            AdditionalAuthorityMembers = _additionalAuthorityMembers,
            LinkAuthorityWebsite = _linkAuthorityWebsite,
            RemarksBaseData = _remarksBaseData,
            RemarksBaseDataAdmin = _remarksBaseDataAdmin,
            IsDeleted = _isDeleted,
            Memberships = _memberships,
            ContactPoints = _contactPoints,
            LinkHomepageGerman = _linkHomepageGerman,
            LinkHomepageFrench = _linkHomepageFrench,
            LinkHomepageItalian = _linkHomepageItalian,
            LinkHomepageRomansh = _linkHomepageRomansh,
            RowVersion = _rowVersion,
            GeneralElectionCommittees = _generalElectionCommittees,
            EiamAssignment = _eiamAssignment ?? new EiamAssignmentBuilder().WithId(_eiamAssignmentId).Build(),
            EiamAssignmentId = _eiamAssignmentId,
            FederalInstitution = _federalInstitution
        };
    }
}
