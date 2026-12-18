using Bk.APG.Business.Models;

namespace Bk.APG.CrossCutting.Tests.Builders;

public class MembershipCandidateLogMessageBuilder
{
    private Guid _id;
    private Guid _generalElectionCommitteeId;
    private GeneralElectionCommittee? _generalElectionCommittee;
    private Guid _personId;
    private Person? _person;
    private string _logMessage;
    private readonly DateTime _created;
    private readonly string _createdBy;
    private readonly DateTime _modified;
    private readonly string _modifiedBy;

    public MembershipCandidateLogMessageBuilder()
    {
        _id = Guid.NewGuid();
        _created = TestValues.PastDateTime();
        _createdBy = TestValues.NextEmail();
        _modified = TestValues.PastDateTime();
        _modifiedBy = TestValues.NextEmail();
        _generalElectionCommitteeId = Guid.NewGuid();
        _personId = Guid.NewGuid();
        _logMessage = TestValues.NextString();
    }

    public MembershipCandidateLogMessageBuilder WithId(Guid id)
    {
        _id = id;
        return this;
    }

    public MembershipCandidateLogMessageBuilder WithLogMessage(string logMessage)
    {
        _logMessage = logMessage;
        return this;
    }

    public MembershipCandidateLogMessageBuilder WithPersonId(Guid personId)
    {
        _personId = personId;
        return this;
    }

    public MembershipCandidateLogMessageBuilder WithPerson(Person person)
    {
        ArgumentNullException.ThrowIfNull(person);

        _person = person;
        _personId = person.Id;
        return this;
    }

    public MembershipCandidateLogMessageBuilder WithGeneralElectionCommitteeId(Guid generalElectionCommitteeId)
    {
        _generalElectionCommitteeId = generalElectionCommitteeId;
        return this;
    }

    public MembershipCandidateLogMessageBuilder WithGeneralElectionCommittee(GeneralElectionCommittee generalElectionCommittee)
    {
        ArgumentNullException.ThrowIfNull(generalElectionCommittee);

        _generalElectionCommittee = generalElectionCommittee;
        _generalElectionCommitteeId = generalElectionCommittee.Id;
        return this;
    }

    public MembershipCandidateLogMessage Build()
    {
        return new MembershipCandidateLogMessage
        {
            Id = _id,
            Created = _created,
            CreatedBy = _createdBy,
            Modified = _modified,
            ModifiedBy = _modifiedBy,
            GeneralElectionCommitteeId = _generalElectionCommitteeId,
            GeneralElectionCommittee = _generalElectionCommittee ?? new GeneralElectionCommitteeBuilder().WithId(_generalElectionCommitteeId).Build(),
            PersonId = _personId,
            Person = _person ?? new PersonBuilder().WithId(_personId).Build(),
            LogMessage = _logMessage
        };
    }
}
