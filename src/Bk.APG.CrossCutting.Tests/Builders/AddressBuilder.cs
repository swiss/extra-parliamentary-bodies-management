using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class AddressBuilder
{
    private Guid _id;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;
    private readonly string? _companyName;
    private readonly string? _street;
    private readonly string? _poBox;
    private readonly string? _zip;
    private string? _city;
    private Guid? _cantonId;
    private Canton? _canton;
    private Guid? _countryId;
    private Country? _country;
    private string? _phone;
    private string? _mobile;
    private string? _email;
    private readonly int _oldId;

    public AddressBuilder()
    {
        _id = Guid.NewGuid();
        _created = TestValues.PastDateTime();
        _createdBy = TestValues.NextEmail();
        _modified = TestValues.PastDateTime();
        _modifiedBy = TestValues.NextEmail();
        _companyName = TestValues.NextCompanyName();
        _street = TestValues.NextStreet();
        _poBox = TestValues.NextString();
        _zip = TestValues.DefaultZip;
        _city = TestValues.NextCity();
        _cantonId = Guid.NewGuid();
        _countryId = Guid.NewGuid();
        _phone = TestValues.DefaultPhone;
        _mobile = TestValues.DefaultPhone;
        _email = TestValues.NextEmail();
        _oldId = TestValues.NextInt();
    }

    public AddressBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public AddressBuilder WithCantonId(Guid? cantonId)
    {
        _cantonId = cantonId;
        return this;
    }

    public AddressBuilder WithCountryId(Guid? countryId)
    {
        _countryId = countryId;
        return this;
    }

    public AddressBuilder WithCity(string? city)
    {
        _city = city;
        return this;
    }

    public AddressBuilder WithCanton(Canton? canton)
    {
        _cantonId = canton?.Id;
        _canton = canton;
        return this;
    }

    public AddressBuilder WithCountry(Country? country)
    {
        _countryId = country?.Id;
        _country = country;
        return this;
    }

    public AddressBuilder WithMobile(string? mobile)
    {
        _mobile = mobile;
        return this;
    }

    public AddressBuilder WithPhone(string? phone)
    {
        _phone = phone;
        return this;
    }

    public AddressBuilder WithEmail(string? email)
    {
        _email = email;
        return this;
    }

    public Address Build()
    {
        return new Address
        {
            Id = _id,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            CompanyName = _companyName,
            Street = _street,
            PoBox = _poBox,
            CountryId = _countryId,
            Country = _country,
            Zip = _zip,
            City = _city,
            CantonId = _cantonId,
            Canton = _canton,
            Phone = _phone,
            Mobile = _mobile,
            Email = _email,
            OldId = _oldId
        };
    }
}
