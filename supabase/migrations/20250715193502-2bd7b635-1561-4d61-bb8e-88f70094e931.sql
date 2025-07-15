-- Inserir alguns dados de exemplo para demonstrar o sistema
INSERT INTO public.disparos_telefone (cpf_cnpj, telefone, evento, data_hora) VALUES
('17392244000160', '11948949627', 'Envio em massa de WhatsApp', '2025-07-15 10:30:00'),
('17392244000160', '11948949627', 'Envio em massa de WhatsApp', '2025-07-14 15:45:00'),
('17392244000160', '11948949620', 'Envio em massa de WhatsApp', '2025-07-13 09:20:00');

-- Inserir mais alguns exemplos com outros CPFs
INSERT INTO public.disparos_telefone (cpf_cnpj, telefone, evento, data_hora) VALUES
('12345678000123', '11999887766', 'Envio em massa de WhatsApp', '2025-07-15 14:15:00'),
('12345678000123', '11999887766', 'Envio em massa de WhatsApp', '2025-07-14 11:30:00'),
('12345678000123', '11888776655', 'Envio em massa de WhatsApp', '2025-07-13 16:45:00'),
('12345678000123', '11888776655', 'Envio em massa de WhatsApp', '2025-07-12 08:20:00'),
('12345678000123', '11777665544', 'Envio em massa de WhatsApp', '2025-07-11 13:10:00');