-- Inserir dados de exemplo no histórico
INSERT INTO public.maiores_valores_historico 
(data_inclusao, cliente, cpf_cnpj, valor_total, faixa_atraso, dias_atraso, parecer, observacoes) 
VALUES 
(CURRENT_DATE, 'João Silva Ltda', '12.345.678/0001-90', 15000.00, '1-7', 5, 'Cliente com histórico positivo, autorizar negociação com desconto de 10%', 'Cliente pontual nos últimos 6 meses'),
(CURRENT_DATE - INTERVAL '1 day', 'Maria Santos ME', '98.765.432/0001-10', 8500.00, '8-14', 12, 'Situação regular, oferecer parcelamento em até 6x', 'Empresa em recuperação'),
(CURRENT_DATE - INTERVAL '2 days', 'Empresa ABC S/A', '11.222.333/0001-44', 25000.00, '15-21', 18, 'Alto valor, necessária aprovação gerencial para desconto acima de 5%', 'Cliente estratégico'),
(CURRENT_DATE - INTERVAL '3 days', 'Comércio XYZ', '44.555.666/0001-77', 7200.00, '22-30', 25, 'Situação crítica, contato urgente necessário', 'Múltiplas tentativas de contato sem sucesso'),
(CURRENT_DATE - INTERVAL '1 week', 'Indústria DEF', '77.888.999/0001-11', 32000.00, '1-7', 3, 'Excelente histórico, autorizar desconto especial de 15%', 'Cliente premium há 5 anos');

-- Inserir dado consolidado de exemplo
INSERT INTO public.maiores_valores_consolidado 
(data_referencia, descricao, faixa_1_7, faixa_8_14, faixa_15_21, faixa_22_30, total_geral, percentual_total, quantidade_clientes, observacoes)
VALUES 
(CURRENT_DATE, '(668 clientes) com vencidos total menor que 10k', 714004.86, 143081.04, 93933.41, 71537.81, 1022557.12, 56, 668, 'Dados consolidados conforme solicitação - clientes com saldo menor que 10k');