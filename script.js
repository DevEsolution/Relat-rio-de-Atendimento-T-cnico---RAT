// script.js

document.addEventListener('DOMContentLoaded', () => {
    // Preenche a data atual ao carregar a página
    const today = new Date().toISOString().slice(0, 10);
    document.getElementById('data').value = today;

    // Função para lidar com a pré-visualização de imagens
    const setupImagePreview = (inputId, previewId) => {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        input.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    preview.src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    };

    // Seleciona os elementos do DOM
    const generatePdfBtn = document.getElementById('generatePdfBtn');
    const generateTxtBtn = document.getElementById('generateTxtBtn');
    const openEmailBtn = document.getElementById('openEmailBtn');
    const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
    const getCoordsCEBtn = document.getElementById('getCoordsCEBtn');
    const getCoordsClienteBtn = document.getElementById('getCoordsClienteBtn');
    const activateOnuBtn = document.getElementById('activateOnuBtn');
    const emailHelpText = document.getElementById('emailHelpText');

    // Função para coletar os dados do formulário
    const getFormData = () => {
        const cliente = document.querySelector('#cliente')?.value || 'N/A';
        const tecnico = document.querySelector('#tecnico')?.value || 'N/A';
        const dataInput = document.querySelector('#data');
        // Formata a data para o padrão brasileiro para exibição
        const data = dataInput.value ? new Date(dataInput.value + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A';
        const observacoes = document.querySelector('#observacoes')?.value || 'Nenhuma observação fornecida.';
        const horaInicio = document.querySelector('#horaInicio')?.value || '';
        const horaFinal = document.querySelector('#horaFinal')?.value || '';
        const numeroChamado = document.querySelector('#numeroChamado')?.value || 'N/A';
        const coordsCE = document.querySelector('#coordsCE')?.value || 'Não capturadas';
        const coordsCliente = document.querySelector('#coordsCliente')?.value || 'Não capturadas';
        const serialRoteador = document.querySelector('#serialRoteador')?.value || 'N/A';
        const serialONU = document.querySelector('#serialONU')?.value || 'N/A';
        const tipoServico = document.querySelector('input[name="tipoServico"]:checked')?.value || 'Não especificado';

        const materiais = [];
        document.querySelectorAll('.material-item').forEach(item => {
            const checkbox = item.querySelector('input[type="checkbox"]');
            const quantityInput = item.querySelector('input[type="number"]');
            if (checkbox.checked && quantityInput.value > 0) {
                materiais.push(`- ${checkbox.value}: ${quantityInput.value}`);
            }
        });

        return {
            cliente,
            tecnico,
            data,
            observacoes,
            horaInicio,
            horaFinal,
            numeroChamado,
            coordsCE,
            coordsCliente,
            serialRoteador,
            serialONU,
            tipoServico,
            materiais: materiais.join('\n')
        };
    };

    // Função para formatar os dados como texto simples
    const formatDataAsText = (data) => {
        let reportText = `*Relatório de Atendimento Técnico*
---------------------------------
*Cliente:* ${data.cliente}
*Nº Chamado:* ${data.numeroChamado}
*Técnico:* ${data.tecnico}
*Data:* ${data.data}
*Horário:* ${data.horaInicio} às ${data.horaFinal}
*Coords. Caixa:* ${data.coordsCE}
*Coords. Cliente:* ${data.coordsCliente}
*Tipo de Serviço:* ${data.tipoServico}
---------------------------------`;

        if (data.materiais) {
            reportText += `\n\n*Equipamentos Ativos:*\n- Roteador S/N: ${data.serialRoteador}\n- ONU S/N: ${data.serialONU}`;
        }

        if (data.materiais) {
            reportText += `\n\n*Materiais Utilizados:*\n${data.materiais}`;
        }

        if (data.observacoes) {
            reportText += `\n\n*Observações:*\n${data.observacoes}`;
        }

        return reportText;
    };

    // Função para habilitar o envio por email
    const enableSharingSteps = () => {
        openEmailBtn.disabled = false;
        sendWhatsAppBtn.disabled = false;
        emailHelpText.style.display = 'block';
    };

    // Adiciona o listener para o botão de gerar PDF
    generatePdfBtn.addEventListener('click', () => {
        const elementsToHide = document.querySelectorAll('.btn, .photo-input, #emailHelpText, .coordinate-capture .btn');
        // Esconde os elementos que não devem aparecer no PDF
        elementsToHide.forEach(el => el.style.visibility = 'hidden');

        const reportContent = document.getElementById('reportForm'); // Elemento que será convertido para PDF
        const options = {
            margin: 1,
            filename: `RAT_${document.getElementById('cliente').value.replace(/ /g, '_')}_${today}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        // Usa a biblioteca html2pdf para gerar o PDF e salvar
        html2pdf().set(options).from(reportContent).save().finally(() => {
            // O bloco .finally() garante que esta parte sempre será executada, com ou sem erro.
            // Mostra os elementos novamente
            elementsToHide.forEach(el => el.style.visibility = 'visible');
            console.log('PDF gerado e baixado com sucesso!');
            enableSharingSteps();
        });
    });

    // Adiciona o listener para o botão de gerar TXT
    generateTxtBtn.addEventListener('click', () => {
        const data = getFormData();
        const textContent = formatDataAsText(data);
        const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
        const filename = `RAT_${document.getElementById('cliente').value.replace(/ /g, '_')}_${today}.txt`;

        // Cria um link temporário para fazer o download do arquivo TXT
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        console.log('TXT gerado e baixado com sucesso!');
        enableSharingSteps();
    });

    // Adiciona o listener para o botão de abrir email
    openEmailBtn.addEventListener('click', () => {
        const data = getFormData();
        
        // **IMPORTANTE**: Altere para o email de destino desejado
        const emailTo = 'destinatario@exemplo.com'; 
        const emailSubject = `Relatório de Atendimento Técnico - Cliente: ${data.cliente}`;
        const emailBody = `
Prezados,

Segue em anexo o Relatório de Atendimento Técnico (RAT).

Atenciosamente,
${data.tecnico}
        `;

        // Cria o link mailto e abre o cliente de email padrão
        const mailtoLink = `mailto:${emailTo}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
        window.location.href = mailtoLink;
    });

    // Adiciona o listener para o botão de enviar por WhatsApp
    sendWhatsAppBtn.addEventListener('click', () => {
        const data = getFormData();
        const textContent = formatDataAsText(data);

        // **IMPORTANTE**: Altere o número de WhatsApp de destino aqui.
        // Formato: 55 (código do país) + DDD + número (sem espaços ou traços).
        const whatsappNumber = '554789284337';
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(textContent)}`;
        window.open(whatsappUrl, '_blank');
    });

    // Adiciona o listener para o botão de ativar ONU
    activateOnuBtn.addEventListener('click', () => {
        const cliente = document.getElementById('cliente').value || 'N/A';
        const numeroChamado = document.getElementById('numeroChamado').value || 'N/A';
        const codigoCliente = document.getElementById('codigoCliente').value || 'N/A';
        const serialRoteador = document.getElementById('serialRoteador').value || 'N/A';
        const serialONU = document.getElementById('serialONU').value || 'N/A';
        const tecnico = document.getElementById('tecnico').value || 'Técnico';

        const activationMessage = `*Solicitação de Provisionamento e Ativação*
---------------------------------
*Cliente:* ${cliente}
*Cód. Cliente:* ${codigoCliente}
*Nº Chamado:* ${numeroChamado}
---------------------------------
*S/N ONU:* ${serialONU}
*S/N Roteador:* ${serialRoteador}
---------------------------------

Prezados,

Solicito o provisionamento e a ativação do equipamento para o cliente referenciado.

Após a ativação, por gentileza, confirmar e responder com as seguintes informações:
1. Níveis de sinal (RX/TX) registrados no sistema.
2. Status do link da porta LAN (100/1000 Mbps).
3. Perfil de velocidade aplicado.

Agradeço a colaboração.

Atenciosamente,
${tecnico}`;

        // **IMPORTANTE**: Altere o número de WhatsApp de destino aqui.
        // Formato: 55 (código do país) + DDD + número (sem espaços ou traços).
        const whatsappNumber = '554789284337';
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(activationMessage)}`;
        window.open(whatsappUrl, '_blank');
    });

    // Função para capturar coordenadas
    const getCoordinates = (targetInputId) => {
        const targetInput = document.getElementById(targetInputId);
        if (!navigator.geolocation) {
            targetInput.value = 'Geolocalização não é suportada pelo seu navegador.';
            return;
        }

        targetInput.value = 'Capturando...';

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(6);
                const lon = position.coords.longitude.toFixed(6);
                targetInput.value = `Lat: ${lat}, Lon: ${lon}`;
            },
            () => {
                targetInput.value = 'Não foi possível obter a localização.';
            }
        );
    };

    getCoordsCEBtn.addEventListener('click', () => getCoordinates('coordsCE'));
    getCoordsClienteBtn.addEventListener('click', () => getCoordinates('coordsCliente'));

    // Configura a pré-visualização para todas as imagens
    // Vistoria
    setupImagePreview('fotoSinalCEVistoria', 'previewSinalCEVistoria');
    setupImagePreview('fotoAncoragemVistoria', 'previewAncoragemVistoria');
    setupImagePreview('fotoSinalONUVistoria', 'previewSinalONUVistoria');
    setupImagePreview('fotoEquipamentosVistoria', 'previewEquipamentosVistoria');

    // Execução
    setupImagePreview('fotoSinalCEExecucao', 'previewSinalCEExecucao');
    setupImagePreview('fotoAncoragemExecucao', 'previewAncoragemExecucao');
    setupImagePreview('fotoSinalONUExecucao', 'previewSinalONUExecucao');
    setupImagePreview('fotoEquipamentosExecucao', 'previewEquipamentosExecucao');

    // Equipamentos Ativos
    setupImagePreview('fotoRoteador', 'previewRoteador');
    setupImagePreview('fotoONU', 'previewONU');

    // --- LÓGICA DA ANIMAÇÃO MATRIX ---
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');

    // Ajusta o tamanho do canvas para a tela inteira
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Caracteres Katakana, clássicos do Matrix
    const katakana = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン';
    const alphabet = katakana;
    const fontSize = 16;
    const columns = canvas.width / fontSize;

    // Array para guardar a posição Y de cada "gota" de chuva em cada coluna
    const rainDrops = [];
    for (let x = 0; x < columns; x++) {
        rainDrops[x] = 1;
    }

    const draw = () => {
        // Fundo preto semi-transparente para criar o efeito de "rastro"
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary-accent').trim(); // Pega o verde do CSS
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < rainDrops.length; i++) {
            const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
            ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);

            // Reseta a gota para o topo de forma aleatória para não ficar sincronizado
            if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                rainDrops[i] = 0;
            }
            rainDrops[i]++;
        }
    };

    setInterval(draw, 33); // Executa a animação a ~30fps
});