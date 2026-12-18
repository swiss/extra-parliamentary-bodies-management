using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class ContactPointBuilder
{
    private Guid _id;
    private int _ogdId;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private Guid _committeeId;
    private Committee? _committee;
    private Guid _contactPointTypeId;
    private ContactPointType? _contactPointType;
    private string _companyName;
    private string _section;
    private DateOnly _beginDate;
    private DateOnly? _endDate;
    private readonly string _street;
    private readonly string _poBox;
    private readonly string _zip;
    private readonly string _city;
    private string _phone;
    private string _email;
    private string _surname;
    private string _givenname;
    private string _title;
    private Language? _language;
    private Guid _languageId;
    private Gender? _gender;
    private Guid _genderId;
    private string _personalPhone;
    private string _personalMobile;
    private string _personalEmail;
    private bool _releasePersonData;
    private readonly int _oldId;

    public ContactPointBuilder()
    {
        _id = TestDataDefaults.NextGuid();
        _ogdId = TestDataDefaults.NextInt();
        _created = TestDataDefaults.PastDateTime();
        _createdBy = TestDataDefaults.NextEmail();
        _modified = TestDataDefaults.PastDateTime();
        _modifiedBy = TestDataDefaults.NextEmail();
        _committeeId = TestDataDefaults.NextGuid();
        _contactPointTypeId = TestDataDefaults.NextGuid();
        _companyName = TestDataDefaults.NextString();
        _section = TestDataDefaults.NextString();
        _beginDate = TestDataDefaults.PastDateOnly();
        _endDate = TestDataDefaults.FutureDateOnly();
        _street = TestDataDefaults.NextStreet();
        _poBox = TestDataDefaults.NextString();
        _zip = TestDataDefaults.NextZip();
        _city = TestDataDefaults.NextCity();
        _phone = TestDataDefaults.NextPhone();
        _email = TestDataDefaults.NextEmail();
        _surname = TestDataDefaults.NextWord();
        _givenname = TestDataDefaults.NextWord();
        _title = TestDataDefaults.NextWord();
        _languageId = TestDataDefaults.NextGuid();
        _genderId = TestDataDefaults.NextGuid();
        _personalPhone = TestDataDefaults.NextPhone();
        _personalMobile = TestDataDefaults.NextPhone();
        _personalEmail = TestDataDefaults.NextEmail();
        _releasePersonData = false;
        _oldId = TestDataDefaults.NextInt();
    }

    public ContactPointBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public ContactPointBuilder WithOgdId(int id)
    {
        _ogdId = id;
        return this;
    }

    public ContactPointBuilder WithCommittee(Committee committee)
    {
        ArgumentNullException.ThrowIfNull(committee);

        _committee = committee;
        _committeeId = committee.Id;
        return this;
    }

    public ContactPointBuilder WithCommitteeId(Guid committeeId)
    {
        _committeeId = committeeId;
        return this;
    }

    public ContactPointBuilder WithBeginDate(DateOnly beginDate)
    {
        _beginDate = beginDate;
        return this;
    }

    public ContactPointBuilder WithEndDate(DateOnly? endDate)
    {
        _endDate = endDate;
        return this;
    }

    public ContactPointBuilder WithContactPointType(ContactPointType contactPointType)
    {
        ArgumentNullException.ThrowIfNull(contactPointType);

        _contactPointType = contactPointType;
        _contactPointTypeId = contactPointType.Id;
        return this;
    }

    public ContactPointBuilder WithLanguage(Language language)
    {
        ArgumentNullException.ThrowIfNull(language);

        _language = language;
        _languageId = language.Id;
        return this;
    }

    public ContactPointBuilder WithLanguageId(Guid languageId)
    {
        _languageId = languageId;
        return this;
    }

    public ContactPointBuilder WithGender(Gender gender)
    {
        ArgumentNullException.ThrowIfNull(gender);

        _gender = gender;
        _genderId = gender.Id;
        return this;
    }

    public ContactPointBuilder WithGenderId(Guid genderId)
    {
        _genderId = genderId;
        return this;
    }

    public ContactPointBuilder WithCompanyName(string companyName)
    {
        _companyName = companyName;
        return this;
    }

    public ContactPointBuilder WithSection(string section)
    {
        _section = section;
        return this;
    }

    public ContactPointBuilder WithSurnameAndGivenName(string surname, string givenname)
    {
        _surname = surname;
        _givenname = givenname;
        return this;
    }

    public ContactPointBuilder WithPhone(string phone)
    {
        _phone = phone;
        return this;
    }

    public ContactPointBuilder WithEmail(string email)
    {
        _email = email;
        return this;
    }

    public ContactPointBuilder WithPersonalPhone(string phone)
    {
        _personalPhone = phone;
        return this;
    }

    public ContactPointBuilder WithPersonalMobile(string mobile)
    {
        _personalMobile = mobile;
        return this;
    }

    public ContactPointBuilder WithPersonalEmail(string email)
    {
        _personalEmail = email;
        return this;
    }

    public ContactPointBuilder WithTitle(string title)
    {
        _title = title;
        return this;
    }

    public ContactPointBuilder WithReleasePersonData(bool releasePersonData)
    {
        _releasePersonData = releasePersonData;
        return this;
    }

    public ContactPoint Build()
    {
        return new ContactPoint
        {
            Id = _id,
            OgdId = _ogdId,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            CommitteeId = _committeeId,
            Committee = _committee ?? new CommitteeBuilder().WithId(_committeeId).Build(),
            ContactPointTypeId = _contactPointTypeId,
            ContactPointType = _contactPointType,
            CompanyName = _companyName,
            Section = _section,
            BeginDate = _beginDate,
            EndDate = _endDate,
            Street = _street,
            PoBox = _poBox,
            Zip = _zip,
            City = _city,
            Phone = _phone,
            Email = _email,
            Surname = _surname,
            GivenName = _givenname,
            Title = _title,
            Language = _language,
            LanguageId = _languageId,
            Gender = _gender,
            GenderId = _genderId,
            PersonalPhone = _personalPhone,
            PersonalMobile = _personalMobile,
            PersonalEmail = _personalEmail,
            ReleasePersonData = _releasePersonData,
            OldId = _oldId
        };
    }
}
