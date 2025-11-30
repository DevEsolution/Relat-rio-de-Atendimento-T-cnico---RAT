// script.js

document.addEventListener('DOMContentLoaded', () => {
    // Preenche a data atual ao carregar a página
    const today = new Date().toISOString().slice(0, 10);
    document.getElementById('data').value = today;

    // --- NOVA ARQUITETURA DE GERAÇÃO DE ZIP ---

    /**
     * Mapeamento oficial de chaves de dados para nomes de arquivo legíveis.
     * Conforme o guia de atualização.
     */
    const RAT_IMAGE_MAP = {
        sinal_ce_vistoria: "Vistoria-Sinal-CE",
        ancoragem_vistoria: "Vistoria-Ancoragem-Drop",
        sinal_onu_vistoria: "Vistoria-Sinal-ONU",
        equipamentos_vistoria: "Vistoria-Equipamentos-Instalados",
        sinal_ce_execucao: "Execucao-Sinal-CE",
        ancoragem_execucao: "Execucao-Ancoragem-Drop",
        sinal_onu_execucao: "Execucao-Sinal-ONU",
        equipamentos_execucao: "Execucao-Equipamentos-Instalados",
        etiqueta_roteador: "Etiqueta-Roteador",
        etiqueta_onu: "Etiqueta-ONU",
    };

    /**
     * Converte um objeto File (de um input) para um Blob, que pode ser adicionado ao ZIP.
     * @param {File} file O arquivo do input.
     * @returns {Promise<Blob>}
     */
    function fileToBlob(file) {
        return new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = () => fetch(reader.result).then(res => res.blob()).then(resolve);
            reader.readAsDataURL(file);
        });
    }

    /**
     * Função principal que gera o pacote .zip com as imagens renomeadas e o relatório .txt.
     */
    async function gerarZipRAT() {
        const loadingOverlay = document.getElementById('loading-overlay');
        loadingOverlay.style.display = 'flex';

        try {
            const zip = new JSZip();
            const cliente = document.getElementById('cliente').value || 'Cliente';
            const data = document.getElementById('data').value || today;

            // 1. Gera o arquivo de resumo .txt
            const formData = getFormData();
            const reportText = formatDataAsText(formData);
            zip.file("RAT-Resumo.txt", reportText);

            // 2. Adiciona as imagens renomeadas
            const fileInputs = document.querySelectorAll("input[type='file'][data-rat-key]");

            for (const input of fileInputs) {
                if (input.files.length === 0) continue; // Pula se não houver arquivo

                const file = input.files[0];
                const key = input.dataset.ratKey;
                const labelName = RAT_IMAGE_MAP[key] || key; // Usa a chave como fallback

                const blob = await fileToBlob(file);
                const extension = file.name.split('.').pop() || 'jpg';
                const fileName = `${labelName}.${extension}`;

                zip.file(fileName, blob, { binary: true });
            }

            // 3. Gera o blob do ZIP
            const zipBlob = await zip.generateAsync({ type: "blob" });

            // 4. Inicia o download
            const link = document.createElement("a");
            link.href = URL.createObjectURL(zipBlob);
            link.download = `RAT_${cliente.replace(/ /g, '_')}_${data}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (error) {
            console.error("Erro ao gerar o arquivo ZIP:", error);
            alert("Ocorreu um erro ao gerar o pacote. Verifique o console para mais detalhes.");
        } finally {
            loadingOverlay.style.display = 'none';
        }
    }

    // --- FUNÇÕES DE SUPORTE E UTILITÁRIOS (mantidas e adaptadas) ---

    /**
     * Configura um input de arquivo para mostrar uma pré-visualização da imagem selecionada.
     * A lógica de redimensionamento foi removida, pois a nova abordagem não requer mais.
     */
    const setupImagePreview = (inputId, previewId) => {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        input.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (file) {
                preview.src = URL.createObjectURL(file);
            } else {
                preview.src = "";
            }
        });
    };

    /**
     * Coleta os dados de todos os campos do formulário para o resumo.
     */
    const getFormData = () => {
        const form = document.getElementById('reportForm');
        const data = new FormData(form);

        const formData = {
            cliente: data.get('cliente') || 'N/A',
            codigoCliente: data.get('codigoCliente') || 'N/A',
            numeroChamado: data.get('numeroChamado') || 'N/A',
            data: data.get('data') ? new Date(data.get('data') + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A',
            horaInicio: data.get('horaInicio') || 'N/A',
            horaFinal: data.get('horaFinal') || 'N/A',
            tecnico: data.get('tecnico') || 'N/A',
            coordsCE: data.get('coordsCE') || 'Não capturadas',
            coordsCliente: data.get('coordsCliente') || 'Não capturadas',
            tipoServico: data.get('tipoServico') || 'Não especificado',
            horarioVistoria: data.get('horarioVistoria') || 'N/A',
            horarioExecucao: data.get('horarioExecucao') || 'N/A',
            serialRoteador: data.get('serialRoteador') || 'N/A',
            serialONU: data.get('serialONU') || 'N/A',
            observacoes: data.get('observacoes') || 'Nenhuma.',
        };

        const materiais = [];
        document.querySelectorAll('.material-item').forEach(item => {
            const checkbox = item.querySelector('input[type="checkbox"]');
            const quantityInput = item.querySelector('input[type="number"]');
            if (checkbox && checkbox.checked && quantityInput && quantityInput.value > 0) {
                materiais.push(`- ${checkbox.value}: ${quantityInput.value}`);
            }
        });
        formData.materiais = materiais.length > 0 ? materiais.join('\n') : 'Nenhum material utilizado.';

        return formData;
    };

    /**
     * Formata os dados coletados em uma string de texto puro para o arquivo RAT.txt.
     */
    const formatDataAsText = (data) => {
        return `Relatório de Atendimento Técnico
=================================
DADOS GERAIS
---------------------------------
Cliente: ${data.cliente}
Código: ${data.codigoCliente}
Nº Chamado: ${data.numeroChamado}
Data: ${data.data}
Técnico: ${data.tecnico}
Horário Atendimento: ${data.horaInicio} às ${data.horaFinal}
Tipo de Serviço: ${data.tipoServico}

Coordenadas Caixa: ${data.coordsCE}
Coordenadas Cliente: ${data.coordsCliente}

=================================
VISTORIA E EXECUÇÃO
---------------------------------
Horário Vistoria: ${data.horarioVistoria}
Horário Execução: ${data.horarioExecucao}

=================================
EQUIPAMENTOS E MATERIAIS
---------------------------------
Serial Roteador: ${data.serialRoteador}
Serial ONU: ${data.serialONU}

Materiais Utilizados:
${data.materiais}

=================================
OBSERVAÇÕES
---------------------------------
${data.observacoes}
`;
    };
    
    // --- EVENT LISTENERS ---

    // Associa o botão principal à nova função de gerar ZIP
    document.getElementById('btnGerarRAT').addEventListener('click', gerarZipRAT);
    
    // Listeners para os botões de geolocalização (mantidos)
    const getCoordsCEBtn = document.getElementById('getCoordsCEBtn');
    const getCoordsClienteBtn = document.getElementById('getCoordsClienteBtn');

    const getCoordinates = (targetInputId) => {
        const targetInput = document.getElementById(targetInputId);
        if (!navigator.geolocation) {
            targetInput.value = 'Geolocalização não é suportada.';
            return;
        }
        targetInput.value = 'Capturando...';
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(6);
                const lon = position.coords.longitude.toFixed(6);
                targetInput.value = `Lat: ${lat}, Lon: ${lon}`;
            },
            () => { targetInput.value = 'Não foi possível obter a localização.'; }
        );
    };

    getCoordsCEBtn.addEventListener('click', () => getCoordinates('coordsCE'));
    getCoordsClienteBtn.addEventListener('click', () => getCoordinates('coordsCliente'));

    // Listener para o botão de ativar ONU (mantido)
    document.getElementById('activateOnuBtn').addEventListener('click', () => {
        const cliente = document.getElementById('cliente').value || 'N/A';
        const numeroChamado = document.getElementById('numeroChamado').value || 'N/A';
        const codigoCliente = document.getElementById('codigoCliente').value || 'N/A';
        const serialRoteador = document.getElementById('serialRoteador').value || 'N/A';
        const serialONU = document.getElementById('serialONU').value || 'N/A';
        const tecnico = document.getElementById('tecnico').value || 'Técnico';

        const activationMessage = `*Solicitação de Provisionamento e Ativação*\n---------------------------------\n*Cliente:* ${cliente}\n*Cód. Cliente:* ${codigoCliente}\n*Nº Chamado:* ${numeroChamado}\n---------------------------------\n*S/N ONU:* ${serialONU}\n*S/N Roteador:* ${serialRoteador}\n---------------------------------\n\nPrezados,\n\nSolicito o provisionamento e a ativação do equipamento para o cliente referenciado.\n\nApós a ativação, por gentileza, confirmar e responder com as seguintes informações:\n1. Níveis de sinal (RX/TX) registrados no sistema.\n2. Status do link da porta LAN (100/1000 Mbps).\n3. Perfil de velocidade aplicado.\n\nAgradeço a colaboração.\n\nAtenciosamente,\n${tecnico}`;

        // Altere o número de destino do WhatsApp aqui
        const whatsappNumber = '55SEUDDDSEUNUMERO';
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(activationMessage)}`;
        window.open(whatsappUrl, '_blank');
    });

    // --- INICIALIZAÇÃO ---

    // Configura a pré-visualização para todas as imagens
    const allPhotoInputs = document.querySelectorAll('.photo-input');
    allPhotoInputs.forEach(input => {
        const previewId = input.id.replace('foto', 'preview');
        setupImagePreview(input.id, previewId);
    });
});
