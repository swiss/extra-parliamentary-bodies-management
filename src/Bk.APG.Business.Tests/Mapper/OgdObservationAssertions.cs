using Swiss.FCh.Cube.RawData.Model;

namespace Bk.APG.Business.Tests.Mapper;

internal static class OgdObservationAssertions
{
    public static void AssertValidDimensionValues(ObservationDataRow row)
    {
        using (Assert.EnterMultipleScope())
        {
            Assert.That(row.Values.Select(v => v.Predicate), Is.Unique);
            Assert.That(row.Values, Has.All.Matches<DimensionValue>(v =>
                v is not null &&
                !string.IsNullOrWhiteSpace(v.Predicate) &&
                !string.IsNullOrWhiteSpace(v.DataTypeUri) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameDe) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameFr) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameIt) &&
                !string.IsNullOrWhiteSpace(v.ShapePropertyMetadata?.NameEn)));
        }
    }
}
