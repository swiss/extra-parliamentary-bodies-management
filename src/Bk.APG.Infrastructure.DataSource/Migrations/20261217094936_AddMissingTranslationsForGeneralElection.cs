using Bk.APG.Business.Models;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Bk.APG.Infrastructure.DataSource.Migrations
{
    /// <inheritdoc />
    public partial class AddMissingTranslationsForGeneralElection : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            ArgumentNullException.ThrowIfNull(migrationBuilder);

            migrationBuilder.Sql(@$"
                UPDATE data.worklist_task_types SET text_de = 'Allgemeine Massnahme prüfen', text_fr = 'Vérifier la mesure générale', text_it = 'Verificare la misura generale' WHERE id = '{WorklistTaskType.GeneralMeasureCheck}';
                UPDATE data.worklist_task_types SET text_de = 'Allgemeine Massnahme validieren', text_fr = 'Valider la mesure générale', text_it = 'Validare la misura generale' WHERE id = '{WorklistTaskType.GeneralMeasureValidate}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Start', text_fr = 'Lancement du RI', text_it = 'Avvio ERI' WHERE id = '{WorklistTaskType.GeneralElectionStart}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Start weiterleiten', text_fr = 'Transmettre le lancement du RI', text_it = 'Inoltrare avvio ERI' WHERE id = '{WorklistTaskType.GeneralElectionDispatch}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Bereit für Bundesratsantrag', text_fr = 'RI prêt pour proposition au CF', text_it = 'ERI pronto per proposta al CF' WHERE id = '{WorklistTaskType.ReadyForFederalCouncilProposal}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Begründungspflicht', text_fr = 'RI justification obligatoire', text_it = 'ERI obbligo di fornire una motivazione' WHERE id = '{WorklistTaskType.GeneralElectionMissingJustifications}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Interessenbindungen ergänzen', text_fr = 'RI compléter les liens d''intérêts', text_it = 'ERI completare i legami d''interesse' WHERE id = '{WorklistTaskType.GeneralElectionPersonInterests}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Personendaten ergänzen', text_fr = 'RI compléter les données personnelles', text_it = 'ERI completare i dati personali' WHERE id = '{WorklistTaskType.GeneralElectionPersonBaseData}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Mitgliedschaft ergänzen', text_fr = 'RI compléter le mandat', text_it = 'ERI completare il mandato' WHERE id = '{WorklistTaskType.GeneralElectionMembershipValidation}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Sekretariat fehlt', text_fr = 'RI secrétariat manquant', text_it = 'ERI segretariato mancante' WHERE id = '{WorklistTaskType.GeneralElectionMissingSecretariat}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Datenschutzberater/-in fehlt', text_fr = 'RI conseiller en protection des données manquant', text_it = 'ERI consulente protezione dati mancante' WHERE id = '{WorklistTaskType.GeneralElectionMissingDataProtectionOfficer}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Wahlvorschlag erstellen', text_fr = 'Établir la liste de candidats pour le RI', text_it = 'Elaborare proposta di candidatura ERI' WHERE id = '{WorklistTaskType.CandidateListCreate}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Wahlvorschlag genehmigen', text_fr = 'Approuver la liste de candidats pour le RI', text_it = 'Approvare proposta di candidatura ERI' WHERE id = '{WorklistTaskType.CandidateListApprove}';
                UPDATE data.worklist_task_types SET text_de = 'GEW Wahlvorschlag übermitteln', text_fr = 'Transmettre la liste de candidats pour le RI', text_it = 'Inviare proposta di candidatura ERI' WHERE id = '{WorklistTaskType.CandidateListForward}';
                UPDATE data.worklist_task_types SET text_de = 'GEW_Ende', text_fr = 'Fin du RI', text_it = 'Fine ERI' WHERE id = '{WorklistTaskType.GeneralElectionEnd}';
                UPDATE data.worklist_task_types SET text_de = 'Überprüfung', text_fr = 'Vérification', text_it = 'Verifica' WHERE id = '5d1d9558-5b78-4e70-a560-4fd1d078ae60';

                UPDATE data.candidate_list_states SET text_de = 'Validiert', text_fr = 'Validé', text_it = 'Validato' WHERE id = '{CandidateListState.Validated}';
                UPDATE data.candidate_list_states SET text_de = 'Für BRA weitergeleitet', text_fr = 'Transmis pour l''annexe du CF', text_it = 'Trasmesso per l''allegato del CF' WHERE id = '{CandidateListState.ReadyForFederalCouncilProposalForwardedGuidAsString}';
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
