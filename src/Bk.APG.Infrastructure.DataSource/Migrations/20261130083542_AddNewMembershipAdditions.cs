using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Bk.APG.Infrastructure.DataSource.Migrations
{
    /// <inheritdoc />
    public partial class AddNewMembershipAdditions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            ArgumentNullException.ThrowIfNull(migrationBuilder);

            migrationBuilder.Sql("""
                INSERT INTO data.membership_additions
                    ("id", "created", "created_by", "modified", "modified_by", "is_deleted",
                     "text_de", "text_fr", "text_it", "text_rm",
                     "description_de", "description_fr", "description_it", "description_rm",
                     "sort", "uri", "old_id", "ogd_id")
                SELECT
                    '516c2eca-e241-4386-a70a-f2865b3cbd93', now(), 'migration', now(), 'migration', false,
                    'Vertretung der steuerpflichtigen Personen', 'Représentant des assujettis', 'Rappresentanza dei contribuenti', '',
                    '', '', '', '', 0,
                    'www.todo.uri.516c2eca-e241-4386-a70a-f2865b3cbd93', 0,
                    COALESCE(MAX("ogd_id"), 0) + 1
                FROM data.membership_additions;

                INSERT INTO data.membership_additions
                    ("id", "created", "created_by", "modified", "modified_by", "is_deleted",
                     "text_de", "text_fr", "text_it", "text_rm",
                     "description_de", "description_fr", "description_it", "description_rm",
                     "sort", "uri", "old_id", "ogd_id")
                SELECT
                    '7b027d5e-addd-435e-9c05-3ba536c8efc0', now(), 'migration', now(), 'migration', false,
                    'Vertretung der Steuerpraxis', 'Représentant des spécialistes fiscaux', 'Rappresentanza degli operatori fiscali', '',
                    '', '', '', '', 0,
                    'www.todo.uri.7b027d5e-addd-435e-9c05-3ba536c8efc0', 0,
                    COALESCE(MAX("ogd_id"), 0) + 1
                FROM data.membership_additions;

                INSERT INTO data.membership_additions
                    ("id", "created", "created_by", "modified", "modified_by", "is_deleted",
                     "text_de", "text_fr", "text_it", "text_rm",
                     "description_de", "description_fr", "description_it", "description_rm",
                     "sort", "uri", "old_id", "ogd_id")
                SELECT
                    'd58494e2-f0d7-44e1-88b8-f8dd671ef291', now(), 'migration', now(), 'migration', false,
                    'Vertretung der Konsumenten und Konsumentinnen', 'Représentant des consommateurs', 'Rappresentanza dei consumatori', '',
                    '', '', '', '', 0,
                    'www.todo.uri.d58494e2-f0d7-44e1-88b8-f8dd671ef291', 0,
                    COALESCE(MAX("ogd_id"), 0) + 1
                FROM data.membership_additions;

                SELECT setval(
                    pg_get_serial_sequence('"data"."membership_additions"', 'ogd_id'),
                    COALESCE((SELECT MAX("ogd_id") FROM "data"."membership_additions"), 0) + 1,
                    false
                );
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            ArgumentNullException.ThrowIfNull(migrationBuilder);

            migrationBuilder.Sql("""
                DELETE FROM data.membership_additions WHERE id in ('516c2eca-e241-4386-a70a-f2865b3cbd93', '7b027d5e-addd-435e-9c05-3ba536c8efc0', 'd58494e2-f0d7-44e1-88b8-f8dd671ef291');
                """);
        }
    }
}
