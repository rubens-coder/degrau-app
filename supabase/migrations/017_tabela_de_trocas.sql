-- 017 · rascunho da tabela de trocas por equipamento (docs/TABELA-DE-TROCAS.md), no grupo "5. Tabela de trocas" das regras do método. Aguarda a aprovação do Eduardo.
insert into public.metodo_regras (chave,grupo,ordem,titulo,texto) values
('trocas-regras-gerais','5. Tabela de trocas',0,'Regras gerais das trocas','1. O que muda e o que fica. A troca mantém o padrão de movimento, as séries, as repetições e o esforço alvo do dia. Só muda o exercício.
2. Nível. Nunca trocar por um exercício de nível acima do degrau da pessoa. Na dúvida, escolher a opção mais fácil da célula.
3. Ordem. Em cada célula, a lista está em ordem de preferência. O app usa a primeira opção que o equipamento do dia permite.
4. Hotel. Sempre usar a versão sem barulho e sem salto. Prender toalha ou elástico só em porta firme, do lado que fecha.
5. Sem carga para subir (em casa). Aumentar repetições, diminuir descanso ou usar a próxima variação da progressão, conforme a regra de evolução 3.4.
6. Segurança. Se a pessoa relatar dor, não trocar por outro exercício do mesmo padrão. Parar e seguir o protocolo de dor.'),
('trocas-01','5. Tabela de trocas',1,'Agachar','Degrau 1-2 — Academia: leg press 45° · agachamento goblet — Halteres/KB: agachamento goblet — Elástico: agachamento com elástico sob os pés — Só o corpo: agachamento até a cadeira › agachamento livre
Degrau 3 — Academia: hack ou smith · goblet pesado — Halteres/KB: goblet com pausa de 2 s embaixo — Elástico: agachamento com elástico duplo — Só o corpo: agachamento livre com 3 s na descida
Degrau 4-5 — Academia: agachamento livre com barra — Halteres/KB: agachamento búlgaro com halteres — Elástico: búlgaro com elástico — Só o corpo: agachamento búlgaro na cadeira'),
('trocas-02','5. Tabela de trocas',2,'Avançar (uma perna de cada vez)','Degrau 1-2 — Academia: passada para trás com apoio — Halteres/KB: passada para trás com halteres leves — Elástico: passada para trás com elástico — Só o corpo: passada para trás com apoio na parede
Degrau 3 — Academia: passada no smith — Halteres/KB: afundo com halteres — Elástico: afundo com elástico — Só o corpo: afundo parado
Degrau 4-5 — Academia: búlgaro com halteres — Halteres/KB: búlgaro com halteres — Elástico: búlgaro com elástico — Só o corpo: búlgaro com 3 s na descida'),
('trocas-03','5. Tabela de trocas',3,'Dobradiça de quadril (posterior e glúteo)','Degrau 1-2 — Academia: mesa flexora · elevação pélvica na máquina — Halteres/KB: dobradiça com halter leve · ponte de glúteo com peso — Elástico: ponte de glúteo com elástico nos joelhos — Só o corpo: dobradiça de quadril · ponte de glúteo
Degrau 3 — Academia: terra romeno com halteres · cadeira flexora — Halteres/KB: terra romeno com halteres — Elástico: bom-dia com elástico — Só o corpo: ponte de glúteo com 1 perna · elevação pélvica no sofá
Degrau 4-5 — Academia: terra romeno com barra · elevação pélvica com barra — Halteres/KB: terra romeno com 1 perna — Elástico: terra romeno com elástico, 1 perna — Só o corpo: elevação pélvica com 1 perna no sofá'),
('trocas-04','5. Tabela de trocas',4,'Empurrar na horizontal (peito e tríceps)','Degrau 1-2 — Academia: supino máquina — Halteres/KB: supino com halteres no chão — Elástico: supino em pé com elástico — Só o corpo: flexão na parede › flexão inclinada na bancada
Degrau 3 — Academia: supino com halteres no banco — Halteres/KB: supino com halteres no banco ou na cama firme — Elástico: supino com elástico, pausa de 1 s — Só o corpo: flexão de joelhos › flexão no chão
Degrau 4-5 — Academia: supino com barra · supino inclinado — Halteres/KB: supino com halteres, 3 s na descida — Elástico: flexão com elástico nas costas — Só o corpo: flexão no chão › flexão com pés elevados'),
('trocas-05','5. Tabela de trocas',5,'Empurrar para cima (ombros)','Degrau 1-2 — Academia: desenvolvimento máquina — Halteres/KB: desenvolvimento sentado com halteres leves — Elástico: desenvolvimento com elástico sob os pés — Só o corpo: prancha alta com toque no ombro · Y na parede
Degrau 3 — Academia: desenvolvimento com halteres sentado — Halteres/KB: desenvolvimento em pé — Elástico: desenvolvimento em pé com elástico — Só o corpo: flexão pike inclinada na cadeira
Degrau 4-5 — Academia: desenvolvimento com barra em pé — Halteres/KB: desenvolvimento com 1 braço em pé — Elástico: desenvolvimento com 1 braço — Só o corpo: flexão pike no chão'),
('trocas-06','5. Tabela de trocas',6,'Puxar na horizontal (meio das costas)','Degrau 1-2 — Academia: remada sentada (máquina ou polia) — Halteres/KB: remada com 1 braço apoiada no banco ou na cama — Elástico: remada sentada com elástico nos pés — Só o corpo: superman em Y · remada na toalha presa na porta
Degrau 3 — Academia: remada cavalinho · remada curvada com halteres — Halteres/KB: remada curvada com halteres — Elástico: remada com elástico ancorado na porta — Só o corpo: remada invertida embaixo de uma mesa muito firme
Degrau 4-5 — Academia: remada curvada com barra — Halteres/KB: remada com 1 braço pesada, pausa no alto — Elástico: remada com elástico, 3 s na volta — Só o corpo: remada invertida com pés elevados'),
('trocas-07','5. Tabela de trocas',7,'Puxar de cima (dorsal)','Degrau 1-2 — Academia: puxada frontal — Halteres/KB: pullover com halter no chão — Elástico: puxada com elástico ancorado no alto da porta — Só o corpo: superman em W · deslizar a toalha puxando com os braços, deitado
Degrau 3 — Academia: barra assistida · puxada com pegada neutra — Halteres/KB: pullover no banco — Elástico: puxada com 1 braço com elástico — Só o corpo: barra fixa só a descida lenta, se tiver barra
Degrau 4-5 — Academia: barra fixa — Halteres/KB: pullover pesado — Elástico: barra fixa assistida com elástico — Só o corpo: barra fixa, se tiver'),
('trocas-08','5. Tabela de trocas',8,'Abdômen (segurar o tronco reto)','Degrau 1-2 — Academia: prancha com joelhos · dead bug — Halteres/KB: dead bug segurando um halter leve — Elástico: dead bug com elástico — Só o corpo: prancha com joelhos › prancha · dead bug
Degrau 3 — Academia: prancha · rollout curto na bola — Halteres/KB: prancha com arrasto de halter — Elástico: dead bug com elástico mais tenso — Só o corpo: prancha com alcance alternado
Degrau 4-5 — Academia: roda abdominal · abdominal na polia — Halteres/KB: prancha com arrasto pesado — Elástico: Pallof com elástico em pé — Só o corpo: prancha longa com alcance'),
('trocas-09','5. Tabela de trocas',9,'Abdômen (resistir à rotação e à inclinação)','Degrau 1-2 — Academia: Pallof na polia leve — Halteres/KB: caminhada segurando 1 halter de um lado — Elástico: Pallof com elástico — Só o corpo: perdigueiro · prancha lateral com joelhos
Degrau 3 — Academia: Pallof na polia com passo — Halteres/KB: caminhada pesada de 1 lado — Elástico: Pallof ajoelhado com elástico — Só o corpo: prancha lateral
Degrau 4-5 — Academia: rotação na polia controlada — Halteres/KB: caminhada pesada com 1 halter no alto — Elástico: Pallof com braços acima da cabeça — Só o corpo: prancha lateral com elevação da perna'),
('trocas-10','5. Tabela de trocas',10,'Panturrilha','Degrau 1-2 — Academia: panturrilha sentado — Halteres/KB: panturrilha em pé com halteres — Elástico: panturrilha com elástico — Só o corpo: elevação de panturrilha no chão
Degrau 3 — Academia: panturrilha em pé na máquina — Halteres/KB: panturrilha no degrau com halteres — Elástico: panturrilha no degrau com elástico — Só o corpo: panturrilha no degrau, as 2 pernas
Degrau 4-5 — Academia: panturrilha no leg press — Halteres/KB: panturrilha com 1 perna e halter — Elástico: — — Só o corpo: panturrilha no degrau com 1 perna'),
('trocas-11','5. Tabela de trocas',11,'Condicionamento (cardio)','Degrau 1-2 — Academia: esteira caminhando · bike leve — Halteres/KB: marcha com halteres leves — Elástico: polichinelo sem salto com elástico nos braços — Só o corpo: marcha estacionária · polichinelo sem salto
Degrau 3 — Academia: bike ou elíptico intervalado · corda naval — Halteres/KB: swing com kettlebell leve — Elástico: corrida estacionária com elástico — Só o corpo: corrida estacionária · subida no degrau
Degrau 4-5 — Academia: remo ergométrico · corda naval forte — Halteres/KB: swing com kettlebell — Elástico: — — Só o corpo: burpee sem salto (hotel) › burpee completo (casa)')
on conflict (chave) do nothing;
