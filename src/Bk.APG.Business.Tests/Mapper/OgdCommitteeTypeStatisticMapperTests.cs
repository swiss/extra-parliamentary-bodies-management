using Bk.APG.Business.Dtos;
using Bk.APG.Business.Mapper;
using Bk.APG.CrossCutting;

namespace Bk.APG.Business.Tests.Mapper;

[TestFixture]
internal class OgdCommitteeTypeStatisticMapperTests
{
    [Test]
    public void ToCommitteeTypeStatisticObservation_WhenDtoIsNull_ThrowsArgumentNullException()
    {
        Assert.That(() => OgdCommitteeTypeStatisticMapper.ToCommitteeTypeStatisticObservation(null!), Throws.TypeOf<ArgumentNullException>());
    }

    [Test]
    public void ToCommitteeTypeStatisticObservation_MapsKeyMetricsAndMaintainsSchemaInvariants()
    {
        var dto = new CommitteeTypeStatisticDto
        {
            ExtraParliamentaryCommissionsCount = 120,
            ExtraParliamentaryCommissionsEdaCount = 15,
            ExtraParliamentaryCommissionsEdaFemalePercentage = 46.7m,
            ExtraParliamentaryCommissionsTotalFemaleCount = 56,
            ExtraParliamentaryCommissionsTotalMaleCount = 64
        };

        var row = OgdCommitteeTypeStatisticMapper.ToCommitteeTypeStatisticObservation(dto);
        var ns = OgdExportConstants.NamespaceCommitteeTypeStatistic;
        var apk = OgdExportConstants.NamespaceExtraparliamentaryCommission;
        var eda = OgdExportConstants.DepartmentEda;

        var valuesByPredicate = row.Values.ToDictionary(v => v.Predicate, v => v.Object);

        Assert.Multiple(() =>
        {
            Assert.That(row.KeyUri, Is.EqualTo($"{ns}:1"));
            Assert.That(valuesByPredicate[$"{ns}:{apk}-count"], Is.EqualTo("120"));
            Assert.That(valuesByPredicate[$"{ns}:{apk}-{eda}-count"], Is.EqualTo("15"));
            Assert.That(valuesByPredicate[$"{ns}:{apk}-{eda}-femalePercentage"], Is.EqualTo("46.7"));
            Assert.That(valuesByPredicate[$"{ns}:{apk}-total-femaleCount"], Is.EqualTo("56"));
            Assert.That(valuesByPredicate[$"{ns}:{apk}-total-maleCount"], Is.EqualTo("64"));

            // Schema invariants across all emitted dimension values
            Assert.That(row.Values, Has.Count.GreaterThan(100));
            Assert.That(row.Values.Select(v => v.Predicate).Distinct().Count(), Is.EqualTo(row.Values.Count));
            Assert.That(row.Values.All(v =>
                !string.IsNullOrWhiteSpace(v.Predicate) &&
                !string.IsNullOrWhiteSpace(v.DataTypeUri) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameDe) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameFr) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameIt) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameEn)), Is.True);
        });
    }
}
