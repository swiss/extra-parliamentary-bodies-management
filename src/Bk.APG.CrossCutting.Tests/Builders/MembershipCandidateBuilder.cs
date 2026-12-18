using Bk.APG.Business.Models;
using Person = Bk.APG.Business.Models.Person;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class MembershipCandidateBuilder
{
    private Guid _id;
    private Guid _generalElectionCommitteeId;
    private GeneralElectionCommittee? _generalElectionCommittee;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private Guid _membershipId;
    private Membership? _membership;
    private string _surname;
    private string _givenName;
    private int _birthYear;
    private Guid _languageId;
    private Language? _language;
    private Guid _genderId;
    private Gender? _gender;
    private Guid _personId;
    private Person? _person;
    private int? _maximumEmploymentLevel;
    private DateOnly _beginDate;
    private DateOnly _endDate;
    private Guid _electionTypeId;
    private Guid _functionId;
    private Function? _function;
    private readonly Guid _electionOfficeId;
    private readonly Guid _membershipAdditionId;
    private readonly string? _justificationLongerDuty;
    private readonly string? _justificationShorterDuty;
    private readonly string? _justificationMemberInFederalDuty;
    private readonly string? _justificationMemberInFederalAssembly;
    private readonly string? _requirementsProfile;
    private string? _remarks;
    private string? _remarksStatus;
    private readonly bool _inCorrelationWithFederalDuty;
    private bool _isDeleted;
    private bool _isSelected;

    public MembershipCandidateBuilder()
    {
        _id = Guid.NewGuid();
        _created = TestValues.PastDateTime();
        _createdBy = TestValues.NextEmail();
        _modified = TestValues.PastDateTime();
        _modifiedBy = TestValues.NextEmail();
        _generalElectionCommitteeId = Guid.NewGuid();
        _membershipId = Guid.NewGuid();
        _surname = TestValues.NextLastName();
        _givenName = TestValues.NextFirstName();
        _birthYear = TestValues.DefaultBirthYear;
        _languageId = Guid.NewGuid();
        _genderId = Guid.NewGuid();
        _personId = Guid.NewGuid();
        _maximumEmploymentLevel = TestValues.NextInt();
        _beginDate = TestValues.PastDateOnly();
        _endDate = TestValues.FutureDateOnly();
        _electionTypeId = Guid.NewGuid();
        _functionId = Guid.NewGuid();
        _electionOfficeId = Guid.NewGuid();
        _membershipAdditionId = Guid.NewGuid();
        _justificationLongerDuty = TestValues.NextString();
        _justificationShorterDuty = TestValues.NextString();
        _justificationMemberInFederalDuty = TestValues.NextString();
        _justificationMemberInFederalAssembly = TestValues.NextString();
        _requirementsProfile = TestValues.NextString();
        _remarks = TestValues.NextString();
        _remarksStatus = TestValues.NextString();
        _isDeleted = false;
        _isSelected = false;
        _inCorrelationWithFederalDuty = false;
    }

    public MembershipCandidateBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public MembershipCandidateBuilder WithMembership(Membership membership)
    {
        ArgumentNullException.ThrowIfNull(membership);

        _membership = membership;
        _membershipId = membership.Id;
        return this;
    }

    public MembershipCandidateBuilder WithLanguageId(Guid id)
    {
        _languageId = id;
        return this;
    }

    public MembershipCandidateBuilder WithLanguage(Language language)
    {
        ArgumentNullException.ThrowIfNull(language);

        _language = language;
        _languageId = language.Id;
        return this;
    }

    public MembershipCandidateBuilder WithGenderId(Guid genderId)
    {
        _genderId = genderId;
        return this;
    }

    public MembershipCandidateBuilder WithGender(Gender gender)
    {
        ArgumentNullException.ThrowIfNull(gender);

        _gender = gender;
        _genderId = gender.Id;
        return this;
    }

    public MembershipCandidateBuilder WithPersonId(Guid personId)
    {
        _personId = personId;
        return this;
    }

    public MembershipCandidateBuilder WithPerson(Person person)
    {
        ArgumentNullException.ThrowIfNull(person);

        _person = person;
        _personId = person.Id;
        return this;
    }

    public MembershipCandidateBuilder WithSurname(string surname)
    {
        _surname = surname;
        return this;
    }

    public MembershipCandidateBuilder WithGivenName(string givenName)
    {
        _givenName = givenName;
        return this;
    }

    public MembershipCandidateBuilder WithBirthYear(int year)
    {
        _birthYear = year;
        return this;
    }

    public MembershipCandidateBuilder WithFunction(Function function)
    {
        ArgumentNullException.ThrowIfNull(function);

        _function = function;
        _functionId = function.Id;
        return this;
    }

    public MembershipCandidateBuilder WithFunctionId(Guid functionId)
    {
        _functionId = functionId;
        return this;
    }

    public MembershipCandidateBuilder WithBeginDate(DateOnly beginDate)
    {
        _beginDate = beginDate;
        return this;
    }

    public MembershipCandidateBuilder WithEndDate(DateOnly endDate)
    {
        _endDate = endDate;
        return this;
    }

    public MembershipCandidateBuilder WithIsActive(bool isActive)
    {
        _beginDate = isActive ? DateOnly.FromDateTime(DateTime.Now.AddDays(-1)) : DateOnly.FromDateTime(DateTime.Now.AddDays(1));
        _endDate = DateOnly.FromDateTime(DateTime.Now.AddDays(2));
        return this;
    }

    public MembershipCandidateBuilder WithIsSelected(bool isSelected)
    {
        _isSelected = isSelected;
        return this;
    }

    public MembershipCandidateBuilder WithIsDeleted(bool isDeleted)
    {
        _isDeleted = isDeleted;
        return this;
    }

    public MembershipCandidateBuilder WithElectionTypeId(Guid electionTypeId)
    {
        _electionTypeId = electionTypeId;
        return this;
    }

    public MembershipCandidateBuilder WithGeneralElectionCommittee(GeneralElectionCommittee committee)
    {
        ArgumentNullException.ThrowIfNull(committee);

        _generalElectionCommittee = committee;
        _generalElectionCommitteeId = committee.Id;
        return this;
    }

    public MembershipCandidateBuilder WithRemarks(string remarks)
    {
        _remarks = remarks;
        return this;
    }

    public MembershipCandidateBuilder WithRemarksStatus(string remarksStatus)
    {
        _remarksStatus = remarksStatus;
        return this;
    }

    public MembershipCandidateBuilder WithMaximumEmploymentLevel(int maximumEmploymentLevel)
    {
        _maximumEmploymentLevel = maximumEmploymentLevel;
        return this;
    }

    public MembershipCandidate Build()
    {
        return new MembershipCandidate
        {
            Id = _id,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            GeneralElectionCommitteeId = _generalElectionCommitteeId,
            GeneralElectionCommittee = _generalElectionCommittee ?? new GeneralElectionCommitteeBuilder().WithId(_generalElectionCommitteeId).Build(),
            MembershipId = _membershipId,
            Membership = _membership ?? new MembershipBuilder().WithId(_membershipId).Build(),
            Surname = _surname,
            GivenName = _givenName,
            BirthYear = _birthYear,
            LanguageId = _languageId,
            Language = _language ?? new LanguageBuilder().WithId(_languageId).Build(),
            GenderId = _genderId,
            Gender = _gender ?? new GenderBuilder().WithId(_genderId).Build(),
            PersonId = _personId,
            Person = _person,
            MaximumEmploymentLevel = _maximumEmploymentLevel,
            BeginDate = _beginDate,
            EndDate = _endDate,
            ElectionTypeId = _electionTypeId,
            ElectionType = new ElectionTypeBuilder().WithId(_electionTypeId).Build(),
            FunctionId = _functionId,
            Function = _function ?? new FunctionBuilder().WithId(_functionId).Build(),
            ElectionOfficeId = _electionOfficeId,
            ElectionOffice = new ElectionOfficeBuilder().WithId(_electionOfficeId).Build(),
            MembershipAdditionId = _membershipAdditionId,
            MembershipAddition = new MembershipAdditionBuilder().WithId(_membershipAdditionId).Build(),
            JustificationLongerDuty = _justificationLongerDuty,
            JustificationShorterDuty = _justificationShorterDuty,
            JustificationMemberInFederalDuty = _justificationMemberInFederalDuty,
            JustificationMemberInFederalAssembly = _justificationMemberInFederalAssembly,
            RequirementsProfile = _requirementsProfile,
            Remarks = _remarks,
            RemarksStatus = _remarksStatus,
            IsDeleted = _isDeleted,
            InCorrelationWithFederalDuty = _inCorrelationWithFederalDuty,
            IsSelected = _isSelected
        };
    }
}
