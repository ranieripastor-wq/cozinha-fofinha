"""Gera as falas do jogo com voz de criança (Francisca mais aguda e rápida).
Uso: pip install edge-tts  e depois  python vozes/gerar.py
Ao mudar uma fala aqui, mude também a chave em jogo.js (função falar)."""
import pathlib
import subprocess
import sys

FALAS = {
    'comecar': 'Vamos cozinhar!',
    'pedido-salada': 'Oi! Eu quero uma salada de frutas!',
    'pedido-sopa': 'Oi! Eu quero uma sopinha de legumes!',
    'pedido-panqueca': 'Oi! Eu quero panquecas!',
    'pedido-sanduiche': 'Oi! Eu quero um sanduíche!',
    'pedido-suco': 'Oi! Eu quero um suco de frutas!',
    'pedido-omelete': 'Oi! Eu quero uma omelete!',
    'pedido-salada-verde': 'Oi! Eu quero uma salada verdinha!',
    'pedido-milkshake': 'Oi! Eu quero um milkshake!',
    'pedido-espetinho': 'Oi! Eu quero um espetinho de frutas!',
    'pedido-pizza': 'Oi! Eu quero uma pizza!',
    'pedido-cupcake': 'Oi! Eu quero um cupcake!',
    'pedido-macarrao': 'Oi! Eu quero um macarrão!',
    'pedido-pure': 'Oi! Eu quero purê de batata!',
    'pedido-misto': 'Oi! Eu quero um misto quente!',
    'pedido-bolo': 'Oi! Eu quero bolo de cenoura!',
    'pedido-torta': 'Oi! Eu quero torta de maçã!',
    'fase-completa': 'Uhuu! Fase completa! Você é demais!',
    'nova-fase': 'Vamos para a próxima fase!',
    'tudo-completo': 'Parabéns! Você terminou todas as fases! Agora é festa na cozinha!',
    'acerto-1': 'Isso!',
    'acerto-2': 'Muito bem!',
    'acerto-3': 'Boa!',
    'acerto-4': 'Hum, que cheiro bom!',
    'erro': 'Hum, esse não! Olha o meu pedido.',
    'mexe': 'Agora mexe, mexe!',
    'pronto': 'Ficou pronto! Leva pra mim!',
    'comer-1': 'Hummm, que delícia! Obrigado!',
    'comer-2': 'Nham nham! Estava uma delícia!',
    'comer-3': 'Hummm! Ficou muito gostoso!',
    'festa': 'Hummm! Você é um super chef!',
    'cocegas-1': 'Hihihi! Faz cócegas!',
    'cocegas-2': 'Ei! Hihi, eu tô com fome!',
    'cocegas-3': 'Oba! Você é meu amigo!',
    'chamar-1': 'Ei! Vem cozinhar comigo!',
    'chamar-2': 'Tô com fome! Me ajuda?',
    'chamar-3': 'Olha aqui, amigo! Eu te mostro!',
    'tchau-1': 'Tchau! Volto amanhã!',
    'tchau-2': 'Valeu, chef! Tchauzinho!',
    'lavar-comeca': 'Hora de lavar a louça! Liga a torneira!',
    'lavar-esfrega': 'Esfrega com a esponja!',
    'lavar-enxagua': 'Agora leva o prato na água!',
    'lavar-fecha': 'Fecha a torneira para não gastar água!',
    'lavar-fechou': 'Muito bem! Economizou água!',
    'lavar-guarda': 'Põe o prato no escorredor!',
    'lavar-fim': 'Uhuu! A louça está brilhando!',
    'descansar': 'Ufa! Cozinhamos muito hoje. Hora de descansar! Até amanhã!',
}

pasta = pathlib.Path(__file__).parent
for nome, texto in FALAS.items():
    if (pasta / f'{nome}.mp3').exists() and '--tudo' not in sys.argv:
        continue  # só grava as falas novas (use --tudo para regravar todas)
    subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', 'pt-BR-FranciscaNeural',
                    '--pitch=+45Hz', '--rate=+12%', '--text', texto,
                    '--write-media', str(pasta / f'{nome}.mp3')], check=True)
    print('ok', nome)
