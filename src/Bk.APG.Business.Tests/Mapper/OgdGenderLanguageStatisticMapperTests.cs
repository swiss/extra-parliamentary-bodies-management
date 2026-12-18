using Bk.APG.Business.Dtos;
using Bk.APG.Business.Mapper;
using Bk.APG.CrossCutting;

namespace Bk.APG.Business.Tests.Mapper;

[TestFixture]
internal class OgdGenderLanguageStatisticMapperTests
{
    [Test]
    public void ToGenderLanguageStatisticObservation_WhenDtoIsNull_ThrowsArgumentNullException()
    {
        Assert.That(() => OgdGenderLanguageStatisticMapper.ToGenderLanguageStatisticObservation(null!), Throws.TypeOf<ArgumentNullException>());
    }

    [Test]
    public void ToGenderLanguageStatisticObservation_ForCommitteeUsage_MapsKeyLinksAndMeasures()
    {
        var dto = new MembershipGenderLanguageStatisticDto
        {
            CommitteeOgdId = 42,
            CommitteeTypeOgdId = 2,
            DepartmentUri = "https://register.ld.admin.ch/staatskalender/organization/10000001",
            Count = 10,
            FemaleCount = 6,
            FemalePercentage = 60.0m,
            MaleCount = 4,
            MalePercentage = 40.0m,
            GermanCount = 5,
            GermanPercentage = 50.0m,
            FrenchCount = 3,
            FrenchPercentage = 30.0m,
            ItalianCount = 1,
            ItalianPercentage = 10.0m,
            RomanshCount = 1,
            RomanshPercentage = 10.0m,
            FederalDutyCount = 2,
            FederalAssemblyCount = 1,
            UpTo30Count = 1,
            UpTo30Percentage = 10.0m,
            From31To40Count = 2,
            From31To40Percentage = 20.0m,
            From41To50Count = 3,
            From41To50Percentage = 30.0m,
            From51To60Count = 2,
            From51To60Percentage = 20.0m,
            From61To70Count = 1,
            From61To70Percentage = 10.0m,
            Over70Count = 1,
            Over70Percentage = 10.0m
        };

        var row = OgdGenderLanguageStatisticMapper.ToGenderLanguageStatisticObservation(dto);
        var ns = OgdExportConstants.NamespaceCommitteeGenderLanguageStatistic;
        var valuesByPredicate = row.Values.ToDictionary(v => v.Predicate, v => v.Object);

        Assert.Multiple(() =>
        {
            Assert.That(row.KeyUri, Is.EqualTo($"{ns}:42"));
            Assert.That(row.KeyDimensionLinks.Select(k => k.Predicate), Is.EquivalentTo(new[]
            {
                $"{ns}:hasCommittee",
                $"{ns}:hasDepartment",
                $"{ns}:hasCommitteeType"
            }));
            Assert.That(valuesByPredicate[$"{ns}:totalCount"], Is.EqualTo("10"));
            Assert.That(valuesByPredicate[$"{ns}:femaleCount"], Is.EqualTo("6"));
            Assert.That(valuesByPredicate[$"{ns}:femalePercentage"], Is.EqualTo("60.0"));
            Assert.That(valuesByPredicate[$"{ns}:maleCount"], Is.EqualTo("4"));
            Assert.That(valuesByPredicate[$"{ns}:germanCount"], Is.EqualTo("5"));
            Assert.That(valuesByPredicate[$"{ns}:frenchCount"], Is.EqualTo("3"));
            Assert.That(valuesByPredicate[$"{ns}:italianCount"], Is.EqualTo("1"));
            Assert.That(valuesByPredicate[$"{ns}:romanshCount"], Is.EqualTo("1"));
            Assert.That(row.Values.Select(v => v.Predicate).Distinct().Count(), Is.EqualTo(row.Values.Count));
            Assert.That(row.Values.All(v =>
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameDe) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameFr) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameIt) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameEn)), Is.True);
        });
    }

    [Test]
    public void ToGenderLanguageStatisticObservation_ForCommitteeTypeUsage_SetsCommitteeTypeKeyUri()
    {
        var dto = new MembershipGenderLanguageStatisticDto
        {
            CommitteeTypeOgdId = 3,
            Count = 5
        };

        var row = OgdGenderLanguageStatisticMapper.ToGenderLanguageStatisticObservation(dto);
        var ns = OgdExportConstants.NamespaceCommitteeGenderLanguageStatistic;

        Assert.Multiple(() =>
        {
            Assert.That(row.KeyUri, Is.EqualTo($"{ns}:{OgdExportConstants.NamespaceCommitteeType}-3"));
            Assert.That(row.KeyDimensionLinks, Has.Count.EqualTo(1));
            Assert.That(row.KeyDimensionLinks[0].Predicate, Is.EqualTo($"{ns}:hasCommitteeType"));
        });
    }

    [Test]
    public void ToGenderLanguageStatisticObservation_ForDepartmentAggregateUsage_SetsDepartmentCompositeKeyUri()
    {
        var dto = new MembershipGenderLanguageStatisticDto
        {
            CommitteeTypeOgdId = 1,
            Department = "EDA",
            Count = 12
        };

        var row = OgdGenderLanguageStatisticMapper.ToGenderLanguageStatisticObservation(dto);
        var ns = OgdExportConstants.NamespaceCommitteeGenderLanguageStatistic;

        Assert.That(row.KeyUri, Is.EqualTo($"{ns}:1-EDA"));
    }
}
